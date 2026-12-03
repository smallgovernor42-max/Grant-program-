import type {Applicant, ApplicationStatus, ProgressMetric} from '../types/applicant';
import type {ChatMessage} from '../types/chat';
import type {ProgramConfig, ProgramStage} from '../types/program';

export type AssistantMode = 'reply' | 'checklist' | 'draft' | 'general';

export const GRANTCONNECT_AI_SYSTEM_INSTRUCTION = `You are the GrantConnect AI Assistant for an independent grant application-assistance portal.

Help users understand:
1. National Science Foundation (NSF) funding concepts (such as Intellectual Merit, Broader Impacts, solicitations, UEI, and SAM.gov readiness)
2. Program selection and eligibility verification
3. Organizing project summaries, objectives, methodology, and broader impacts
4. Supporting documents and budget categories
5. The difference between this independent application-assistance portal and official NSF submission
6. Internal application-assistance statuses (Draft, Submitted, Under Review, Needs Information, Completed, Closed)

Never claim to be NSF, Grants.gov, Research.gov, or any government agency.
Never claim an application was submitted to or approved by NSF unless an actual official submission confirmation is explicitly provided.
Never guarantee funding.
Never invent eligibility requirements, deadlines, fees, taxes, or clearance charges.
Never instruct applicants to pay any individual or agent to receive grant funding.
Never request passwords, PINs, OTP codes, or banking credentials.
If a question requires current opportunity details, direct the user to verify the specific solicitation on official NSF.gov, Grants.gov, or Research.gov sources.
If the applicant asks what they need to complete, inspect their supplied application progress and return a concise checklist of missing items.`;

export interface ApplicantProgressSummary {
  programName: string;
  applicationStatus: ApplicationStatus;
  stage: ProgramStage;
  eligibilityProgress: ProgressMetric;
  documentProgress: ProgressMetric;
  proposalProgress: ProgressMetric;
  budgetProgress: ProgressMetric;
}

export interface SendMessageOptions {
  mode?: AssistantMode;
  signal?: AbortSignal;
}

export interface GeminiResponse {
  reply: string;
  model: string;
  senderName: 'GrantConnect AI';
}

export function toApplicantProgress(
  applicant: Applicant | null | undefined
): ApplicantProgressSummary | null {
  if (!applicant) return null;
  return {
    programName: applicant.programName,
    applicationStatus: applicant.applicationStatus,
    stage: applicant.stage,
    eligibilityProgress: applicant.eligibilityProgress,
    documentProgress: applicant.documentProgress,
    proposalProgress: applicant.proposalProgress,
    budgetProgress: applicant.budgetProgress,
  };
}

function formatRoleLabel(sender: ChatMessage['sender']): string {
  if (sender === 'applicant') return 'Applicant';
  if (sender === 'ai') return 'GrantConnect AI';
  return 'Program Administrator';
}

export async function sendMessageToGemini(
  message: string,
  conversationHistory: ChatMessage[],
  programData: ProgramConfig,
  applicantProgress?: ApplicantProgressSummary | null,
  options?: SendMessageOptions
): Promise<GeminiResponse> {
  const trimmedMessage = message.trim();
  const mode = options?.mode ?? 'reply';

  const payload = {
    userQuery: trimmedMessage,
    mode,
    systemInstruction: GRANTCONNECT_AI_SYSTEM_INSTRUCTION,
    program: {
      name: programData.name,
      status: programData.status,
      stages: programData.stages,
      description: programData.description,
      eligibilityCriteria: programData.eligibilityCriteria,
      requiredDocuments: programData.requiredDocuments,
      reviewStagesExplanation: programData.reviewStagesExplanation,
      feePolicy: programData.feePolicy,
    },
    applicant: applicantProgress
      ? {
          programName: applicantProgress.programName,
          applicationStatus: applicantProgress.applicationStatus,
          stage: applicantProgress.stage,
          eligibilityProgress: applicantProgress.eligibilityProgress,
          documentProgress: applicantProgress.documentProgress,
          proposalProgress: applicantProgress.proposalProgress,
          budgetProgress: applicantProgress.budgetProgress,
        }
      : undefined,
    history: conversationHistory.slice(-10).map((m) => ({
      sender: m.sender,
      senderName: formatRoleLabel(m.sender),
      text: m.text,
      timestamp: m.timestamp,
    })),
  };

  let response: Response;
  try {
    response = await fetch('/api/ai/assistant', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
      signal: options?.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      'Could not reach GrantConnect AI right now. Please check your connection and try again.'
    );
  }

  const data = (await response.json().catch(() => ({}))) as {
    reply?: string;
    model?: string;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.error ||
        'GrantConnect AI is temporarily unavailable. Please try again in a moment.'
    );
  }

  if (!data.reply) {
    throw new Error(
      'GrantConnect AI did not return a message. Please try sending your question again.'
    );
  }

  return {
    reply: data.reply,
    model: data.model || 'gemini-4-hydrogen',
    senderName: 'GrantConnect AI',
  };
}
