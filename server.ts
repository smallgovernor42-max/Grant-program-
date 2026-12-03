import 'dotenv/config';
import crypto from 'crypto';
import express, {type NextFunction, type Request, type Response} from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, ThinkingLevel} from '@google/genai';
import {
  ALLOWED_INTERNAL_STATUSES,
  UPLOADS_DIR,
  createAdminSession,
  getAdminCredentialRow,
  getDocumentRecordForDownload,
  insertPortalApplication,
  listPortalApplications,
  lookupApplicationStatusByIdAndEmail,
  revokeAdminSession,
  saveInitialAdminCredential,
  updateApplicationStatus,
  verifyAdminSession,
  type PortalInternalStatus,
} from './server/db.ts';
import {
  ALLOWED_DOC_EXTENSIONS,
  ALLOWED_MIME_TYPES,
  BLOCKED_EXEC_EXTENSIONS,
  createCsrfToken,
  createRateLimiter,
  generateSessionToken,
  hashPassword,
  hashToken,
  sanitizeCsvCell,
  sanitizeDisplayFilename,
  sanitizeText,
  securityHeadersMiddleware,
  verifyMagicBytes,
  verifyPassword,
  verifySameOriginAndCsrf,
} from './server/security.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const SYSTEM_INSTRUCTION = `You are the GrantConnect AI Assistant for an independent grant application-assistance portal.

Help users understand:
1. National Science Foundation (NSF) funding concepts (such as Intellectual Merit, Broader Impacts, solicitations, UEI, and SAM.gov readiness)
2. Program selection & eligibility checklists
3. Organizing project summaries, objectives, methodology, and broader impacts
4. Supporting documents and budget categories
5. The difference between this independent application-assistance portal and official NSF submission
6. Application-assistance statuses (Draft, Submitted, Under Review, Needs Information, Completed, Closed)

Strict Policy & Safety Rules:
- You belong to GrantConnect, an INDEPENDENT application-assistance portal. Never claim to be NSF, Grants.gov, Research.gov, or any government agency.
- Never claim an application was submitted to or approved by NSF unless an actual official submission confirmation is explicitly provided.
- Official NSF proposals MUST be submitted through the appropriate NSF, Grants.gov, or Research.gov system for the specific funding opportunity.
- Never invent real NSF funding opportunities, solicitations, eligibility requirements, or deadlines.
- If a user asks about current opportunity rules, awards, or deadlines, direct them to verify the specific solicitation on official NSF.gov, Grants.gov, or Research.gov sources.
- Never guarantee funding or promise review outcomes or disbursement timelines.
- Never invent fees, taxes, or clearance charges, and never instruct applicants to pay any individual or agent to receive grant funding.
- Never request passwords, PINs, OTP codes, or banking credentials.
- If required program information is unavailable in the supplied context, explicitly state that it is unavailable.
- Give clear checklists of incomplete items when asked, using only supplied application data.`;

interface AssistantApplicantContext {
  programName: string;
  applicationStatus: string;
  stage: string;
  eligibilityProgress: {completed: number; total: number; missingItems: string[]};
  documentProgress: {completed: number; total: number; missingItems: string[]};
  proposalProgress: {completed: number; total: number; missingItems: string[]};
  budgetProgress: {completed: number; total: number; missingItems: string[]};
}

interface AssistantProgramContext {
  name: string;
  status: string;
  stages: string[];
  description: string;
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  reviewStagesExplanation: string;
  feePolicy: string;
}

interface AssistantHistoryItem {
  sender: string;
  senderName: string;
  text: string;
  timestamp: string;
}

interface AssistantRequestBody {
  userQuery?: string;
  mode?: 'reply' | 'checklist' | 'draft' | 'general';
  applicant?: AssistantApplicantContext;
  program?: AssistantProgramContext;
  history?: AssistantHistoryItem[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildContextPrompt(body: AssistantRequestBody): string {
  const sections: string[] = [];

  if (body.program) {
    sections.push(
      `SUPPLIED PROGRAM DATA:
- Program Name: ${sanitizeText(body.program.name, 200)}
- Program Status: ${sanitizeText(body.program.status, 100)}
- Stages: ${(body.program.stages || []).map((s) => sanitizeText(s, 60)).join(' -> ')}
- Description: ${sanitizeText(body.program.description, 800)}
- Eligibility Criteria: ${(body.program.eligibilityCriteria || []).map((c) => sanitizeText(c, 300)).join('; ')}
- Required Documents: ${(body.program.requiredDocuments || []).map((d) => sanitizeText(d, 200)).join('; ')}
- Stage Process Explanation: ${sanitizeText(body.program.reviewStagesExplanation, 800)}
- Fee Policy: ${sanitizeText(body.program.feePolicy, 500)}`
    );
  }

  if (body.applicant) {
    const a = body.applicant;
    sections.push(
      `SUPPLIED APPLICATION PROGRESS DATA:
- Program: ${sanitizeText(a.programName, 200)}
- Current Status: ${sanitizeText(a.applicationStatus, 60)}
- Current Stage: ${sanitizeText(a.stage, 60)}
- Eligibility Progress: ${a.eligibilityProgress.completed}/${a.eligibilityProgress.total} (Missing: ${a.eligibilityProgress.missingItems.length > 0 ? a.eligibilityProgress.missingItems.join(', ') : 'None'})
- Document Progress: ${a.documentProgress.completed}/${a.documentProgress.total} (Missing: ${a.documentProgress.missingItems.length > 0 ? a.documentProgress.missingItems.join(', ') : 'None'})
- Proposal Progress: ${a.proposalProgress.completed}/${a.proposalProgress.total} (Missing: ${a.proposalProgress.missingItems.length > 0 ? a.proposalProgress.missingItems.join(', ') : 'None'})
- Budget Progress: ${a.budgetProgress.completed}/${a.budgetProgress.total} (Missing: ${a.budgetProgress.missingItems.length > 0 ? a.budgetProgress.missingItems.join(', ') : 'None'})`
    );
  }

  if (body.history && body.history.length > 0) {
    const recent = body.history.slice(-8);
    sections.push(
      `RECENT CONVERSATION HISTORY:\n${recent
        .map(
          (m) =>
            `[${sanitizeText(m.timestamp, 40)}] ${sanitizeText(m.senderName, 60)} (${sanitizeText(m.sender, 20)}): ${sanitizeText(m.text, 1000)}`
        )
        .join('\n')}`
    );
  }

  let taskInstruction =
    'Respond helpfully, concisely, and accurately to the user query based strictly on the supplied data.';
  if (body.mode === 'checklist') {
    taskInstruction =
      'Inspect the application progress data above and provide a clear, concise checklist of any missing or incomplete items across Eligibility, Documents, Proposal, and Budget, plus clear next steps. Remind the user that official NSF proposals must be submitted via NSF.gov, Research.gov, or Grants.gov.';
  } else if (body.mode === 'draft') {
    taskInstruction =
      'Draft a polite, clear administrator reply addressing the latest message using only the supplied program and progress data.';
  }

  sections.push(`TASK MODE: ${taskInstruction}`);
  sections.push(
    `USER QUERY: ${sanitizeText(body.userQuery || 'Please review the application status and missing steps.', 2000)}`
  );

  return sections.join('\n\n');
}

async function generateWithRetry(ai: GoogleGenAI, prompt: string, maxAttempts = 2): Promise<string> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });
      const text = response.text?.trim();
      if (!text) {
        throw new Error('Empty response returned by Gemini model.');
      }
      return text;
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
      }
    }
  }
  throw lastError;
}

function getBearerToken(req: Request): string | null {
  const authHeader = req.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token.length >= 32 ? token : null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const rawToken = getBearerToken(req);
  if (!rawToken) {
    res.status(401).json({error: 'Administrator authentication is required.'});
    return;
  }
  const tokenHash = hashToken(rawToken);
  if (!verifyAdminSession(tokenHash)) {
    res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
    return;
  }
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isValidOptionalUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createApplicationId(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `GC-ASSIST-${y}${m}${d}-${suffix}`;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(express.json({limit: '15mb'}));

  const aiLimiter = createRateLimiter({
    windowMs: 5 * 60 * 1000,
    maxRequests: 30,
    message: 'Too many AI requests. Please wait a few minutes before asking again.',
  });

  const applicationLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 12,
    message: 'Too many submissions from this address. Please wait before submitting again.',
  });

  const authLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: 15,
    message: 'Too many sign-in attempts. Please wait 15 minutes before trying again.',
  });

  const lookupLimiter = createRateLimiter({
    windowMs: 10 * 60 * 1000,
    maxRequests: 25,
    message: 'Too many status lookup attempts. Please wait a moment and try again.',
  });

  const getIntegrationsStatus = () => {
    const hasGeminiKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    const hasPostgres = Boolean(process.env.DATABASE_URL?.trim());
    const hasCloudStorage = Boolean(
      process.env.S3_BUCKET?.trim() || process.env.GCS_BUCKET?.trim()
    );
    const emailProvider = process.env.RESEND_API_KEY?.trim()
      ? 'Resend'
      : process.env.SENDGRID_API_KEY?.trim()
        ? 'SendGrid'
        : process.env.SMTP_HOST?.trim()
          ? 'SMTP'
          : null;
    const envAdminConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const hasSetupAdminPassword = Boolean(getAdminCredentialRow());

    return {
      database: {
        activeEngine: 'sqlite-local',
        label: 'SQLite (data/grantconnect.db)',
        connected: true,
        postgresqlConfigured: hasPostgres,
        missingEnvForProduction: hasPostgres ? [] : ['DATABASE_URL'],
      },
      fileStorage: {
        activeBackend: 'local-disk',
        label: 'Local Disk (uploads/)',
        connected: true,
        cloudStorageConfigured: hasCloudStorage,
        missingEnvForProduction: hasCloudStorage ? [] : ['S3_BUCKET or GCS_BUCKET'],
      },
      email: {
        configured: Boolean(emailProvider),
        provider: emailProvider,
        requiredEnvVars: ['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM'],
      },
      ai: {
        configured: hasGeminiKey,
        model: 'gemini-4-hydrogen',
        endpoint: '/api/ai/assistant',
        requiredEnvVars: hasGeminiKey ? [] : ['GEMINI_API_KEY'],
      },
      publicAuth: {
        enabled: false,
        mode: 'Public intake + Application-Assistance ID & Email verification',
      },
      adminAuth: {
        configured: envAdminConfigured || hasSetupAdminPassword,
        mode: envAdminConfigured
          ? 'ADMIN_PASSCODE env var'
          : hasSetupAdminPassword
            ? 'First-run scrypt password in SQLite'
            : 'Initial password setup required',
      },
    };
  };

  app.get('/api/health', (_req: Request, res: Response) => {
    const integrations = getIntegrationsStatus();
    res.json({
      ok: true,
      aiConfigured: integrations.ai.configured,
      databaseEngine: integrations.database.activeEngine,
      emailConfigured: integrations.email.configured,
    });
  });

  app.get('/api/integrations-status', (_req: Request, res: Response) => {
    res.json(getIntegrationsStatus());
  });

  app.get('/api/csrf-token', (_req: Request, res: Response) => {
    res.json({csrfToken: createCsrfToken()});
  });

  // Public application-assistance submission
  app.post(
    '/api/applications',
    applicationLimiter,
    verifySameOriginAndCsrf,
    (req: Request, res: Response) => {
      const body = (req.body || {}) as Record<string, unknown>;

      // Honeypot spam protection
      if (typeof body.websiteHp === 'string' && body.websiteHp.trim().length > 0) {
        res.status(400).json({error: 'Submission rejected by spam filter.'});
        return;
      }

      if (body.disclaimerAccepted !== true) {
        res.status(400).json({
          error:
            'You must acknowledge that this is an independent application-assistance portal and not an official NSF submission.',
        });
        return;
      }

      const applicantRaw = (body.applicant || {}) as Record<string, unknown>;
      const opportunityRaw = (body.opportunity || {}) as Record<string, unknown>;
      const projectRaw = (body.project || {}) as Record<string, unknown>;
      const organizationRaw = (body.organization || {}) as Record<string, unknown>;
      const budgetRaw = (body.budget || {}) as Record<string, unknown>;
      const docsRaw = Array.isArray(body.documents) ? body.documents : [];

      const applicant = {
        fullName: sanitizeText(applicantRaw.fullName, 120),
        email: sanitizeText(applicantRaw.email, 160),
        phone: sanitizeText(applicantRaw.phone, 40),
        country: sanitizeText(applicantRaw.country, 80),
        state: sanitizeText(applicantRaw.state, 80),
        organization: sanitizeText(applicantRaw.organization, 160),
        organizationType: sanitizeText(applicantRaw.organizationType, 80),
        role: sanitizeText(applicantRaw.role, 80),
      };

      if (
        !applicant.fullName ||
        !isValidEmail(applicant.email) ||
        !applicant.country ||
        !applicant.organization ||
        !applicant.organizationType ||
        !applicant.role
      ) {
        res.status(400).json({
          error: 'Please complete all required applicant fields with a valid email address.',
        });
        return;
      }

      const requestedAmount = Number(opportunityRaw.requestedAmount);
      const opportunity = {
        opportunityTitle: sanitizeText(opportunityRaw.opportunityTitle, 200),
        opportunityNumber: sanitizeText(opportunityRaw.opportunityNumber, 80),
        researchArea: sanitizeText(opportunityRaw.researchArea, 120),
        projectTitle: sanitizeText(opportunityRaw.projectTitle, 200),
        requestedAmount: Number.isFinite(requestedAmount) && requestedAmount >= 0 ? requestedAmount : -1,
      };

      if (
        !opportunity.opportunityTitle ||
        !opportunity.opportunityNumber ||
        !opportunity.researchArea ||
        !opportunity.projectTitle ||
        opportunity.requestedAmount < 0
      ) {
        res.status(400).json({
          error: 'Please complete all funding opportunity and project title fields.',
        });
        return;
      }

      const project = {
        summary: sanitizeText(projectRaw.summary, 2500),
        problem: sanitizeText(projectRaw.problem, 2500),
        objectives: sanitizeText(projectRaw.objectives, 2500),
        methodology: sanitizeText(projectRaw.methodology, 2500),
        expectedOutcomes: sanitizeText(projectRaw.expectedOutcomes, 2500),
        broaderImpacts: sanitizeText(projectRaw.broaderImpacts, 2500),
        timeline: sanitizeText(projectRaw.timeline, 400),
      };

      if (
        !project.summary ||
        !project.problem ||
        !project.objectives ||
        !project.methodology ||
        !project.expectedOutcomes ||
        !project.broaderImpacts ||
        !project.timeline
      ) {
        res.status(400).json({
          error: 'Please complete all required project narrative fields.',
        });
        return;
      }

      const organization = {
        description: sanitizeText(organizationRaw.description, 1500),
        website: sanitizeText(organizationRaw.website, 240),
        uei: sanitizeText(organizationRaw.uei, 40),
        samStatus: sanitizeText(organizationRaw.samStatus, 60),
        principalInvestigator: sanitizeText(organizationRaw.principalInvestigator, 120),
        keyPersonnel: sanitizeText(organizationRaw.keyPersonnel, 600),
      };

      if (
        !organization.description ||
        !isValidOptionalUrl(organization.website) ||
        !organization.samStatus ||
        !organization.principalInvestigator
      ) {
        res.status(400).json({
          error: 'Please complete organization details with a valid website URL (if provided).',
        });
        return;
      }

      const num = (v: unknown) => {
        const parsed = Number(v);
        return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) / 100 : -1;
      };
      const personnel = num(budgetRaw.personnel);
      const equipment = num(budgetRaw.equipment);
      const travel = num(budgetRaw.travel);
      const materials = num(budgetRaw.materials);
      const researchCosts = num(budgetRaw.researchCosts);
      const other = num(budgetRaw.other);
      const justification = sanitizeText(budgetRaw.justification, 2000);

      if (
        personnel < 0 ||
        equipment < 0 ||
        travel < 0 ||
        materials < 0 ||
        researchCosts < 0 ||
        other < 0 ||
        !justification
      ) {
        res.status(400).json({
          error: 'Budget line items must be non-negative numbers and include a justification.',
        });
        return;
      }

      const total =
        Math.round((personnel + equipment + travel + materials + researchCosts + other) * 100) / 100;

      const budget = {
        personnel,
        equipment,
        travel,
        materials,
        researchCosts,
        other,
        total,
        justification,
      };

      // Strict file validation (type, extension, size <= 5MB, magic bytes, no executables)
      if (docsRaw.length > 5) {
        res.status(400).json({error: 'A maximum of 5 documents can be uploaded per submission.'});
        return;
      }

      const preparedDocs: Array<{
        id: string;
        originalName: string;
        storedFilename: string;
        mimeType: string;
        sizeBytes: number;
        sha256: string;
        buffer: Buffer;
        targetPath: string;
      }> = [];

      for (const rawDoc of docsRaw) {
        const docObj = (rawDoc || {}) as Record<string, unknown>;
        const rawName = sanitizeText(docObj.name, 160);
        const mimeType = sanitizeText(docObj.mimeType, 120).toLowerCase();
        const contentBase64 = typeof docObj.contentBase64 === 'string' ? docObj.contentBase64 : '';

        if (!rawName || !contentBase64) {
          res.status(400).json({error: 'Invalid uploaded document payload.'});
          return;
        }

        const displayName = sanitizeDisplayFilename(rawName);
        const ext = path.extname(displayName).toLowerCase();

        if (BLOCKED_EXEC_EXTENSIONS.has(ext) || !ALLOWED_DOC_EXTENSIONS.has(ext)) {
          res.status(400).json({
            error: `File "${displayName}" is not an allowed document format. Permitted formats: PDF, DOCX, TXT, CSV, PNG, JPG.`,
          });
          return;
        }

        if (mimeType && !ALLOWED_MIME_TYPES.has(mimeType)) {
          res.status(400).json({
            error: `File "${displayName}" has an unsupported MIME type.`,
          });
          return;
        }

        let buffer: Buffer;
        try {
          buffer = Buffer.from(contentBase64, 'base64');
        } catch {
          res.status(400).json({error: `Unable to decode uploaded file "${displayName}".`});
          return;
        }

        const maxBytes = 5 * 1024 * 1024;
        if (buffer.length === 0 || buffer.length > maxBytes) {
          res.status(400).json({
            error: `File "${displayName}" must be between 1 byte and 5 MB.`,
          });
          return;
        }

        if (!verifyMagicBytes(ext, buffer)) {
          res.status(400).json({
            error: `File "${displayName}" failed content signature verification.`,
          });
          return;
        }

        const docId = `doc-${crypto.randomUUID()}`;
        const storedFilename = `${crypto.randomUUID()}${ext}`;
        const resolvedPath = path.resolve(UPLOADS_DIR, storedFilename);
        if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({error: 'Invalid document storage path.'});
          return;
        }

        const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
        preparedDocs.push({
          id: docId,
          originalName: displayName,
          storedFilename,
          mimeType: mimeType || 'application/octet-stream',
          sizeBytes: buffer.length,
          sha256,
          buffer,
          targetPath: resolvedPath,
        });
      }

      const applicationId = createApplicationId();
      const submittedAt = new Date().toISOString();

      try {
        for (const doc of preparedDocs) {
          fs.writeFileSync(doc.targetPath, doc.buffer);
        }

        insertPortalApplication({
          id: applicationId,
          submittedAt,
          status: 'Submitted',
          applicant,
          opportunity,
          project,
          organization,
          budget,
          documents: preparedDocs.map((d) => ({
            id: d.id,
            originalName: d.originalName,
            storedFilename: d.storedFilename,
            mimeType: d.mimeType,
            sizeBytes: d.sizeBytes,
            sha256: d.sha256,
          })),
        });

        console.info(`Portal submission recorded: id=${applicationId} status=Submitted docs=${preparedDocs.length}`);

        res.status(201).json({
          applicationId,
          submittedAt,
          status: 'Submitted',
          documentCount: preparedDocs.length,
          message:
            'Receipt confirmed by the independent GrantConnect portal. This does NOT constitute submission to or approval by the National Science Foundation.',
        });
      } catch (err) {
        // Clean up any partial files on write failure
        for (const doc of preparedDocs) {
          if (fs.existsSync(doc.targetPath)) {
            fs.unlinkSync(doc.targetPath);
          }
        }
        console.error('Failed to persist application:', err instanceof Error ? err.message : 'Unknown error');
        res.status(500).json({error: 'Unable to save application right now. Please try again.'});
      }
    }
  );

  // Safe status lookup requiring both applicationId and applicant email
  app.post('/api/applications/lookup', lookupLimiter, (req: Request, res: Response) => {
    const body = (req.body || {}) as {applicationId?: unknown; email?: unknown};
    const applicationId = sanitizeText(body.applicationId, 64).toUpperCase();
    const email = sanitizeText(body.email, 160);

    if (!applicationId || !isValidEmail(email)) {
      res.status(400).json({
        error: 'Enter both your Application-Assistance ID and the email address used during submission.',
      });
      return;
    }

    const found = lookupApplicationStatusByIdAndEmail(applicationId, email);
    if (!found) {
      res.status(404).json({
        error: 'No matching application record was found for that ID and email combination.',
      });
      return;
    }

    res.json({application: found});
  });

  // Admin auth status (first-run setup if ADMIN_PASSCODE unset and no DB hash exists)
  app.get('/api/admin/auth-status', (req: Request, res: Response) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const envConfigured = Boolean(envPasscode && envPasscode.length > 0);
    const dbRow = getAdminCredentialRow();
    const hasSetupPassword = Boolean(dbRow);
    const bearer = getBearerToken(req);
    const authenticated = bearer ? verifyAdminSession(hashToken(bearer)) : false;

    res.json({
      envConfigured,
      hasSetupPassword,
      requiresSetup: !envConfigured && !hasSetupPassword,
      authenticated,
    });
  });

  // One-time admin password setup (locked once claimed or when ADMIN_PASSCODE is set)
  app.post(
    '/api/admin/setup',
    authLimiter,
    verifySameOriginAndCsrf,
    (req: Request, res: Response) => {
      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      if (envPasscode && envPasscode.length > 0) {
        res.status(403).json({
          error: 'Administrator passcode is already configured via environment settings.',
        });
        return;
      }

      if (getAdminCredentialRow()) {
        res.status(409).json({
          error: 'Administrator password has already been initialized. Please sign in.',
        });
        return;
      }

      const body = (req.body || {}) as {password?: unknown};
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({
          error: 'Choose an administrator password between 8 and 128 characters.',
        });
        return;
      }

      const {hash, salt} = hashPassword(password);
      const saved = saveInitialAdminCredential(hash, salt);
      if (!saved) {
        res.status(409).json({error: 'Administrator account already configured.'});
        return;
      }

      const {rawToken, tokenHash} = generateSessionToken();
      createAdminSession(tokenHash);
      res.status(201).json({token: rawToken});
    }
  );

  // Admin login
  app.post(
    '/api/admin/login',
    authLimiter,
    verifySameOriginAndCsrf,
    (req: Request, res: Response) => {
      const body = (req.body || {}) as {password?: unknown};
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password) {
        res.status(400).json({error: 'Administrator password is required.'});
        return;
      }

      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      let valid = false;

      if (envPasscode && envPasscode.length > 0) {
        const a = Buffer.from(password, 'utf8');
        const b = Buffer.from(envPasscode, 'utf8');
        valid = a.length === b.length && crypto.timingSafeEqual(a, b);
      } else {
        const dbRow = getAdminCredentialRow();
        if (!dbRow) {
          res.status(409).json({
            error: 'No administrator password has been configured yet. Complete initial setup first.',
          });
          return;
        }
        valid = verifyPassword(password, dbRow.password_hash, dbRow.salt);
      }

      if (!valid) {
        res.status(401).json({error: 'Invalid administrator credentials.'});
        return;
      }

      const {rawToken, tokenHash} = generateSessionToken();
      createAdminSession(tokenHash);
      res.json({token: rawToken});
    }
  );

  app.post('/api/admin/logout', verifySameOriginAndCsrf, (req: Request, res: Response) => {
    const rawToken = getBearerToken(req);
    if (rawToken) {
      revokeAdminSession(hashToken(rawToken));
    }
    res.json({ok: true});
  });

  // Protected Admin routes
  app.get('/api/admin/applications', requireAdminAuth, (_req: Request, res: Response) => {
    const applications = listPortalApplications();
    res.json({applications});
  });

  app.patch(
    '/api/admin/applications/:id/status',
    requireAdminAuth,
    verifySameOriginAndCsrf,
    (req: Request, res: Response) => {
      const id = sanitizeText(req.params.id, 64);
      const body = (req.body || {}) as {status?: unknown; note?: unknown};
      const status = sanitizeText(body.status, 40) as PortalInternalStatus;
      const note =
        sanitizeText(body.note, 500) || `Status updated to ${status} by administrator.`;

      if (!ALLOWED_INTERNAL_STATUSES.includes(status)) {
        res.status(400).json({error: 'Invalid internal application status.'});
        return;
      }

      const updated = updateApplicationStatus(id, status, 'Portal Administrator', note);
      if (!updated) {
        res.status(404).json({error: 'Application record not found.'});
        return;
      }

      res.json({ok: true, status});
    }
  );

  app.get('/api/admin/applications/export.csv', requireAdminAuth, (_req: Request, res: Response) => {
    const apps = listPortalApplications();
    const header = [
      'Application ID',
      'Status',
      'Submitted At',
      'Applicant Name',
      'Organization',
      'Organization Type',
      'Opportunity Number',
      'Opportunity Title',
      'Project Title',
      'Requested Amount',
      'Total Budget',
      'Documents Count',
    ]
      .map(sanitizeCsvCell)
      .join(',');

    const rows = apps.map((app) => {
      const applicant = app.applicant as Record<string, unknown>;
      const opp = app.opportunity as Record<string, unknown>;
      const budget = app.budget as Record<string, unknown>;
      return [
        app.id,
        app.status,
        app.submittedAt,
        applicant.fullName ?? '',
        applicant.organization ?? '',
        applicant.organizationType ?? '',
        opp.opportunityNumber ?? '',
        opp.opportunityTitle ?? '',
        opp.projectTitle ?? '',
        opp.requestedAmount ?? 0,
        budget.total ?? 0,
        app.documents.length,
      ]
        .map(sanitizeCsvCell)
        .join(',');
    });

    const csv = [header, ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="grantconnect-portal-metadata.csv"'
    );
    res.send(csv);
  });

  app.get(
    '/api/admin/applications/:id/documents/:docId',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const id = sanitizeText(req.params.id, 64);
      const docId = sanitizeText(req.params.docId, 80);
      const doc = getDocumentRecordForDownload(id, docId);
      if (!doc) {
        res.status(404).json({error: 'Document record not found.'});
        return;
      }

      const resolved = path.resolve(UPLOADS_DIR, doc.stored_filename);
      if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
        res.status(404).json({error: 'Document file unavailable on server.'});
        return;
      }

      res.setHeader('Content-Type', doc.mime_type || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${sanitizeDisplayFilename(doc.original_name)}"`
      );
      res.sendFile(resolved);
    }
  );

  // Gemini AI Assistant endpoint
  app.post('/api/ai/assistant', aiLimiter, async (req: Request, res: Response) => {
    const body = (req.body || {}) as AssistantRequestBody;
    if (!body.userQuery && body.mode !== 'checklist' && body.mode !== 'draft') {
      res.status(400).json({error: 'A message or assistant mode is required.'});
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable live AI responses.',
      });
      return;
    }

    try {
      const prompt = buildContextPrompt(body);
      const reply = await generateWithRetry(ai, prompt);
      res.json({reply, model: 'gemini-4-hydrogen'});
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unexpected error calling Gemini API.';
      console.error('Gemini API error:', errMsg);
      const lower = errMsg.toLowerCase();
      if (
        lower.includes('api_key_invalid') ||
        lower.includes('permission_denied') ||
        lower.includes('403') ||
        lower.includes('400')
      ) {
        res.status(400).json({
          error: 'Gemini API authentication failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (lower.includes('resource_exhausted') || lower.includes('429')) {
        res.status(429).json({
          error: 'Gemini API rate limit reached. Please wait a moment and try again.',
        });
        return;
      }
      res.status(502).json({
        error: `Unable to reach the Gemini AI assistant right now (${errMsg}).`,
      });
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`GrantConnect server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start GrantConnect server:', err);
  process.exit(1);
});
