export type PortalInternalStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Needs Information'
  | 'Completed'
  | 'Closed';

export const PORTAL_INTERNAL_STATUSES: PortalInternalStatus[] = [
  'Draft',
  'Submitted',
  'Under Review',
  'Needs Information',
  'Completed',
  'Closed',
];

export type OpportunityRecordKind = 'Official Portal Reference' | 'DEMO DATA';

export type EligibilityCategory =
  | 'All Eligible Entities'
  | 'Higher Education & Nonprofits'
  | 'Small Business (SBIR/STTR)'
  | 'Demo Practice Template';

export interface FundingOpportunity {
  id: string;
  recordKind: OpportunityRecordKind;
  title: string;
  fundingOpportunityNumber: string;
  agency: string;
  agencyFilterGroup: string;
  program: string;
  eligibilityCategory: EligibilityCategory;
  description: string;
  eligibility: string;
  awardInformation: string;
  deadline: string;
  submissionMethod: 'Research.gov' | 'Grants.gov' | 'NSF.gov / Research.gov';
  officialSource: string;
  officialApplicationUrl: string;
  preparationChecklist?: string[];
}

export interface ApplicantStepData {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  state: string;
  organization: string;
  organizationType: string;
  role: string;
}

export interface OpportunityStepData {
  opportunityTitle: string;
  opportunityNumber: string;
  researchArea: string;
  projectTitle: string;
  requestedAmount: string;
}

export interface ProjectStepData {
  summary: string;
  problem: string;
  objectives: string;
  methodology: string;
  expectedOutcomes: string;
  broaderImpacts: string;
  timeline: string;
}

export interface OrganizationStepData {
  description: string;
  website: string;
  uei: string;
  samStatus: string;
  principalInvestigator: string;
  keyPersonnel: string;
}

export interface BudgetStepData {
  personnel: string;
  equipment: string;
  travel: string;
  materials: string;
  researchCosts: string;
  other: string;
  justification: string;
}

export interface StagedDocument {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  contentBase64: string;
}

export interface ApplicationFormState {
  applicant: ApplicantStepData;
  opportunity: OpportunityStepData;
  project: ProjectStepData;
  organization: OrganizationStepData;
  budget: BudgetStepData;
  documents: StagedDocument[];
  disclaimerAccepted: boolean;
  websiteHp: string;
}

export interface SubmissionConfirmation {
  applicationId: string;
  submittedAt: string;
  status: PortalInternalStatus;
  documentCount: number;
  message: string;
}

export interface StatusHistoryEntry {
  id?: number;
  status: PortalInternalStatus;
  changedAt: string;
  actor: string;
  note: string;
}

export interface StatusLookupResult {
  id: string;
  submittedAt: string;
  updatedAt: string;
  status: PortalInternalStatus;
  projectTitle: string;
  opportunityTitle: string;
  opportunityNumber: string;
  organizationName: string;
  documentCount: number;
  statusHistory: StatusHistoryEntry[];
}

export interface AdminApplicationRecord {
  id: string;
  submittedAt: string;
  updatedAt: string;
  status: PortalInternalStatus;
  applicant: ApplicantStepData;
  opportunity: {
    opportunityTitle: string;
    opportunityNumber: string;
    researchArea: string;
    projectTitle: string;
    requestedAmount: number;
  };
  project: ProjectStepData;
  organization: OrganizationStepData;
  budget: {
    personnel: number;
    equipment: number;
    travel: number;
    materials: number;
    researchCosts: number;
    other: number;
    total: number;
    justification: string;
  };
  documents: Array<{
    id: string;
    originalName: string;
    mimeType: string;
    sizeBytes: number;
    uploadedAt: string;
  }>;
  statusHistory: StatusHistoryEntry[];
}
