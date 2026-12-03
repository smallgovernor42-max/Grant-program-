import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

export const DATA_DIR = path.join(ROOT_DIR, 'data');
export const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, {recursive: true});
fs.mkdirSync(UPLOADS_DIR, {recursive: true});

const DB_PATH = path.join(DATA_DIR, 'grantconnect.db');
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS admin_auth (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    salt TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS portal_applications (
    id TEXT PRIMARY KEY,
    submitted_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    status TEXT NOT NULL,
    applicant_json TEXT NOT NULL,
    opportunity_json TEXT NOT NULL,
    project_json TEXT NOT NULL,
    organization_json TEXT NOT NULL,
    budget_json TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS portal_documents (
    id TEXT PRIMARY KEY,
    application_id TEXT NOT NULL,
    original_name TEXT NOT NULL,
    stored_filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    sha256 TEXT NOT NULL,
    uploaded_at TEXT NOT NULL,
    FOREIGN KEY (application_id) REFERENCES portal_applications(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS portal_status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    application_id TEXT NOT NULL,
    status TEXT NOT NULL,
    changed_at TEXT NOT NULL,
    actor TEXT NOT NULL,
    note TEXT NOT NULL,
    FOREIGN KEY (application_id) REFERENCES portal_applications(id) ON DELETE CASCADE
  );
`);

export type PortalInternalStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Needs Information'
  | 'Completed'
  | 'Closed';

export const ALLOWED_INTERNAL_STATUSES: PortalInternalStatus[] = [
  'Draft',
  'Submitted',
  'Under Review',
  'Needs Information',
  'Completed',
  'Closed',
];

export interface StoredDocumentRow {
  id: string;
  application_id: string;
  original_name: string;
  stored_filename: string;
  mime_type: string;
  size_bytes: number;
  sha256: string;
  uploaded_at: string;
}

export interface StoredHistoryRow {
  id: number;
  application_id: string;
  status: PortalInternalStatus;
  changed_at: string;
  actor: string;
  note: string;
}

export interface StoredApplicationRow {
  id: string;
  submitted_at: string;
  updated_at: string;
  status: PortalInternalStatus;
  applicant_json: string;
  opportunity_json: string;
  project_json: string;
  organization_json: string;
  budget_json: string;
}

export function getAdminCredentialRow(): {password_hash: string; salt: string} | undefined {
  return db
    .prepare('SELECT password_hash, salt FROM admin_auth WHERE id = 1')
    .get() as {password_hash: string; salt: string} | undefined;
}

export function saveInitialAdminCredential(passwordHash: string, salt: string): boolean {
  const existing = getAdminCredentialRow();
  if (existing) return false;
  db.prepare(
    'INSERT INTO admin_auth (id, password_hash, salt, created_at) VALUES (1, ?, ?, ?)'
  ).run(passwordHash, salt, new Date().toISOString());
  return true;
}

export function createAdminSession(tokenHash: string, ttlMs = 8 * 60 * 60 * 1000): void {
  const now = Date.now();
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now);
  db.prepare(
    'INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)'
  ).run(tokenHash, new Date(now).toISOString(), now + ttlMs);
}

export function verifyAdminSession(tokenHash: string): boolean {
  const row = db
    .prepare('SELECT expires_at FROM admin_sessions WHERE token_hash = ?')
    .get(tokenHash) as {expires_at: number} | undefined;
  if (!row) return false;
  if (Date.now() >= row.expires_at) {
    db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    return false;
  }
  return true;
}

export function revokeAdminSession(tokenHash: string): void {
  db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
}

export interface CreateApplicationInput {
  id: string;
  submittedAt: string;
  status: PortalInternalStatus;
  applicant: Record<string, unknown>;
  opportunity: Record<string, unknown>;
  project: Record<string, unknown>;
  organization: Record<string, unknown>;
  budget: Record<string, unknown>;
  documents: Array<{
    id: string;
    originalName: string;
    storedFilename: string;
    mimeType: string;
    sizeBytes: number;
    sha256: string;
  }>;
}

export function insertPortalApplication(input: CreateApplicationInput): void {
  db.exec('BEGIN');
  try {
    db.prepare(
      `INSERT INTO portal_applications (
        id, submitted_at, updated_at, status,
        applicant_json, opportunity_json, project_json, organization_json, budget_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      input.id,
      input.submittedAt,
      input.submittedAt,
      input.status,
      JSON.stringify(input.applicant),
      JSON.stringify(input.opportunity),
      JSON.stringify(input.project),
      JSON.stringify(input.organization),
      JSON.stringify(input.budget)
    );

    const docStmt = db.prepare(
      `INSERT INTO portal_documents (
        id, application_id, original_name, stored_filename, mime_type, size_bytes, sha256, uploaded_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const doc of input.documents) {
      docStmt.run(
        doc.id,
        input.id,
        doc.originalName,
        doc.storedFilename,
        doc.mimeType,
        doc.sizeBytes,
        doc.sha256,
        input.submittedAt
      );
    }

    db.prepare(
      `INSERT INTO portal_status_history (
        application_id, status, changed_at, actor, note
      ) VALUES (?, ?, ?, ?, ?)`
    ).run(
      input.id,
      input.status,
      input.submittedAt,
      'Applicant Portal',
      'Application-assistance package received by independent portal.'
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function listPortalApplications(): Array<{
  id: string;
  submittedAt: string;
  updatedAt: string;
  status: PortalInternalStatus;
  applicant: Record<string, unknown>;
  opportunity: Record<string, unknown>;
  project: Record<string, unknown>;
  organization: Record<string, unknown>;
  budget: Record<string, unknown>;
  documents: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
  }>;
  statusHistory: Array<{
    id: number;
    status: PortalInternalStatus;
    changedAt: string;
    actor: string;
    note: string;
  }>;
}> {
  const apps = db
    .prepare('SELECT * FROM portal_applications ORDER BY submitted_at DESC')
    .all() as unknown as StoredApplicationRow[];

  const docs = db
    .prepare('SELECT * FROM portal_documents ORDER BY uploaded_at ASC')
    .all() as unknown as StoredDocumentRow[];

  const histories = db
    .prepare('SELECT * FROM portal_status_history ORDER BY id ASC')
    .all() as unknown as StoredHistoryRow[];

  const docsByApp = new Map<string, StoredDocumentRow[]>();
  for (const d of docs) {
    const arr = docsByApp.get(d.application_id) ?? [];
    arr.push(d);
    docsByApp.set(d.application_id, arr);
  }

  const historyByApp = new Map<string, StoredHistoryRow[]>();
  for (const h of histories) {
    const arr = historyByApp.get(h.application_id) ?? [];
    arr.push(h);
    historyByApp.set(h.application_id, arr);
  }

  return apps.map((row) => ({
    id: row.id,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
    status: row.status,
    applicant: JSON.parse(row.applicant_json) as Record<string, unknown>,
    opportunity: JSON.parse(row.opportunity_json) as Record<string, unknown>,
    project: JSON.parse(row.project_json) as Record<string, unknown>,
    organization: JSON.parse(row.organization_json) as Record<string, unknown>,
    budget: JSON.parse(row.budget_json) as Record<string, unknown>,
    documents: (docsByApp.get(row.id) ?? []).map((d) => ({
      id: d.id,
      originalName: d.original_name,
      mimeType: d.mime_type,
      sizeBytes: d.size_bytes,
      uploadedAt: d.uploaded_at,
    })),
    statusHistory: (historyByApp.get(row.id) ?? []).map((h) => ({
      id: h.id,
      status: h.status,
      changedAt: h.changed_at,
      actor: h.actor,
      note: h.note,
    })),
  }));
}

export function lookupApplicationStatusByIdAndEmail(
  id: string,
  email: string
): {
  id: string;
  submittedAt: string;
  updatedAt: string;
  status: PortalInternalStatus;
  projectTitle: string;
  opportunityTitle: string;
  opportunityNumber: string;
  organizationName: string;
  documentCount: number;
  statusHistory: Array<{
    status: PortalInternalStatus;
    changedAt: string;
    actor: string;
    note: string;
  }>;
} | null {
  const row = db
    .prepare('SELECT * FROM portal_applications WHERE id = ?')
    .get(id) as StoredApplicationRow | undefined;
  if (!row) return null;

  const applicant = JSON.parse(row.applicant_json) as {email?: string};
  const storedEmail = (applicant.email || '').trim().toLowerCase();
  const providedEmail = email.trim().toLowerCase();
  if (!storedEmail || !providedEmail) return null;

  const a = Buffer.from(storedEmail);
  const b = Buffer.from(providedEmail);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  const opportunity = JSON.parse(row.opportunity_json) as {
    opportunityTitle?: string;
    opportunityNumber?: string;
    projectTitle?: string;
  };
  const organization = JSON.parse(row.organization_json) as {organizationName?: string};
  const applicantOrg = JSON.parse(row.applicant_json) as {organization?: string};

  const docCountRow = db
    .prepare('SELECT COUNT(*) as cnt FROM portal_documents WHERE application_id = ?')
    .get(row.id) as {cnt: number};

  const histories = db
    .prepare('SELECT * FROM portal_status_history WHERE application_id = ? ORDER BY id ASC')
    .all(row.id) as unknown as StoredHistoryRow[];

  return {
    id: row.id,
    submittedAt: row.submitted_at,
    updatedAt: row.updated_at,
    status: row.status,
    projectTitle: opportunity.projectTitle || 'Untitled Project',
    opportunityTitle: opportunity.opportunityTitle || 'Selected Opportunity',
    opportunityNumber: opportunity.opportunityNumber || 'N/A',
    organizationName: applicantOrg.organization || organization.organizationName || 'Organization',
    documentCount: docCountRow?.cnt ?? 0,
    statusHistory: histories.map((h) => ({
      status: h.status,
      changedAt: h.changed_at,
      actor: h.actor,
      note: h.note,
    })),
  };
}

export function updateApplicationStatus(
  id: string,
  newStatus: PortalInternalStatus,
  actor: string,
  note: string
): boolean {
  const existing = db
    .prepare('SELECT id FROM portal_applications WHERE id = ?')
    .get(id) as {id: string} | undefined;
  if (!existing) return false;

  const now = new Date().toISOString();
  db.exec('BEGIN');
  try {
    db.prepare(
      'UPDATE portal_applications SET status = ?, updated_at = ? WHERE id = ?'
    ).run(newStatus, now, id);

    db.prepare(
      `INSERT INTO portal_status_history (application_id, status, changed_at, actor, note)
       VALUES (?, ?, ?, ?, ?)`
    ).run(id, newStatus, now, actor, note);

    db.exec('COMMIT');
    return true;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getDocumentRecordForDownload(
  applicationId: string,
  docId: string
): StoredDocumentRow | undefined {
  return db
    .prepare(
      'SELECT * FROM portal_documents WHERE id = ? AND application_id = ?'
    )
    .get(docId, applicationId) as StoredDocumentRow | undefined;
}

// Seed 2 realistic demonstration assistance records if empty
function seedInitialApplications(): void {
  const countRow = db
    .prepare('SELECT COUNT(*) as cnt FROM portal_applications')
    .get() as {cnt: number};
  if ((countRow?.cnt ?? 0) > 0) return;

  const sample1: CreateApplicationInput = {
    id: 'GC-ASSIST-20261128-DEMO01',
    submittedAt: '2026-11-28T15:10:00.000Z',
    status: 'Under Review',
    applicant: {
      fullName: 'Dr. Elena Rostova (Sample)',
      email: 'sample.applicant@pacificstem.demo',
      phone: '503-555-0142',
      country: 'United States',
      state: 'Oregon',
      organization: 'Pacific Community STEM Institute',
      organizationType: 'Nonprofit Organization',
      role: 'Principal Investigator',
    },
    opportunity: {
      opportunityTitle: 'Sample STEM Workforce & Lab Capacity Template (Demo)',
      opportunityNumber: 'DEMO-NSF-001',
      researchArea: 'STEM Education & Workforce',
      projectTitle: 'Regional Rural Instrumentation & Teacher Workshop Pilot',
      requestedAmount: 145000,
    },
    project: {
      summary:
        'A two-year collaborative assistance plan preparing regional community educators to integrate open-source sensor labs.',
      problem:
        'Rural community colleges lack shared instrumentation guides and structured evaluation plans.',
      objectives:
        '1) Establish 4 shared sensor kits; 2) Train 24 instructors; 3) Publish open curriculum modules.',
      methodology:
        'Mixed-methods cohort workshops paired with quarterly formative assessment checkpoints.',
      expectedOutcomes:
        'Increased student readiness in applied data collection and laboratory workflows.',
      broaderImpacts:
        'Expands technical STEM readiness across three underserved rural school districts.',
      timeline: '24 months (Q1 2027 – Q4 2028)',
    },
    organization: {
      description:
        'Regional 501(c)(3) educational partnership supporting community college STEM labs.',
      website: 'https://pacificstem.demo',
      uei: 'SAMPLE123456',
      samStatus: 'Active',
      principalInvestigator: 'Dr. Elena Rostova',
      keyPersonnel: 'Marcus Chen (Co-PI), Priya Patel (Assessment Lead)',
    },
    budget: {
      personnel: 68000,
      equipment: 42000,
      travel: 9500,
      materials: 12500,
      researchCosts: 8000,
      other: 5000,
      total: 145000,
      justification:
        'Personnel covers summer curriculum stipends; equipment funds four portable benchtop sensor kits.',
    },
    documents: [],
  };

  const sample2: CreateApplicationInput = {
    id: 'GC-ASSIST-20261201-DEMO02',
    submittedAt: '2026-12-01T18:40:00.000Z',
    status: 'Needs Information',
    applicant: {
      fullName: 'Jordan Alvarez (Sample)',
      email: 'jordan.alvarez@civicdata.demo',
      phone: '512-555-0198',
      country: 'United States',
      state: 'Texas',
      organization: 'Central Texas Civic Research Collective',
      organizationType: 'Independent Research Organization',
      role: 'Program Coordinator',
    },
    opportunity: {
      opportunityTitle: 'Sample Undergraduate Research Infrastructure Template (Demo)',
      opportunityNumber: 'DEMO-NSF-002',
      researchArea: 'Data & Cyberinfrastructure',
      projectTitle: 'Open Environmental Sensor Archive for Undergraduate Cohorts',
      requestedAmount: 88500,
    },
    project: {
      summary:
        'Prepares proposal documentation for an open environmental data repository supporting student capstones.',
      problem:
        'Undergraduate teams lack standardized metadata templates for local watershed sensor logs.',
      objectives:
        'Standardize CSV/NetCDF schemas and onboard three partner teaching labs.',
      methodology:
        'Iterative schema design with faculty reviewers followed by a two-semester pilot.',
      expectedOutcomes:
        'Reusable open dataset archive and onboarding playbook for Research.gov submission.',
      broaderImpacts:
        'Enables hands-on environmental data literacy for first-generation STEM undergraduates.',
      timeline: '18 months',
    },
    organization: {
      description:
        'Civic research nonprofit connecting community labs with university capstone cohorts.',
      website: 'https://civicdata.demo',
      uei: 'Pending / In Progress',
      samStatus: 'In Progress',
      principalInvestigator: 'Jordan Alvarez',
      keyPersonnel: 'Dr. Samuel Okafor (Faculty Advisor)',
    },
    budget: {
      personnel: 44000,
      equipment: 18000,
      travel: 4500,
      materials: 7000,
      researchCosts: 11000,
      other: 4000,
      total: 88500,
      justification:
        'Supports research coordinator effort, cloud archive pilot hosting, and student travel.',
    },
    documents: [],
  };

  insertPortalApplication(sample1);
  updateApplicationStatus(
    sample1.id,
    'Under Review',
    'Rachel Vance',
    'Initial completeness check passed; reviewing broader impacts alignment.'
  );

  insertPortalApplication(sample2);
  updateApplicationStatus(
    sample2.id,
    'Needs Information',
    'Rachel Vance',
    'Requested updated SAM.gov registration confirmation before readiness completion.'
  );
}

seedInitialApplications();
