import type {ProgramStage} from './program';

export type ApplicationStatus =
  | 'Draft'
  | 'In Progress'
  | 'Under Review'
  | 'Action Needed'
  | 'Approved (Demo)';

export type OnlineStatus = 'Online' | 'Active 12m ago' | 'Away';

export interface ProgressMetric {
  completed: number;
  total: number;
  percent: number;
  missingItems: string[];
}

export interface StageChecklistItem {
  stage: ProgramStage;
  status: 'completed' | 'in_progress' | 'pending';
  notes: string;
}

export interface Applicant {
  id: string;
  name: string;
  organization: string;
  role: string;
  email: string;
  location: string;
  avatarUrl: string;
  onlineStatus: OnlineStatus;
  programId: string;
  programName: string;
  applicationStatus: ApplicationStatus;
  label: string;
  assignedTo: string;
  stage: ProgramStage;
  submittedDate: string;
  requestedAmount: string;
  eligibilityProgress: ProgressMetric;
  documentProgress: ProgressMetric;
  proposalProgress: ProgressMetric;
  budgetProgress: ProgressMetric;
  stageChecklist: StageChecklistItem[];
}

export interface AdminProfile {
  id: string;
  name: string;
  title: string;
  email: string;
  avatarUrl: string;
}
