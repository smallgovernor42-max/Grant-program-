export type ProgramStage =
  | 'Profile'
  | 'Eligibility'
  | 'Project'
  | 'Budget'
  | 'Documents'
  | 'Review';

export interface ProgramConfig {
  id: string;
  name: string;
  status: string;
  description: string;
  maxAwardDemo: string;
  cycleWindow: string;
  stages: ProgramStage[];
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  reviewStagesExplanation: string;
  feePolicy: string;
  unavailableFieldsNote: string;
}

export interface CampaignItem {
  id: string;
  title: string;
  programName: string;
  audience: string;
  status: 'Active' | 'Scheduled' | 'Draft';
  recipientsCount: number;
  responseRate: string;
  lastUpdated: string;
  summary: string;
}
