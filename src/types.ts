export type Step = 'initial' | 'recipient-proposal' | 'recipient-accepted-initial' | 'recipient-proposed-alternative' | 'final-status';

export interface ClientInfo {
  clientName: string;
  contactPerson: string;
  clientPhone: string;
  surveyType: '신규' | '재확인';
}

export interface Proposal {
  date: string;
  time: string;
}

export interface AppData {
  step: Step;
  clientInfo: ClientInfo;
  initialProposal: Proposal;
  alternativeProposal?: Proposal;
  finalStatus?: 'initial-accepted' | 'alternative-accepted' | 'alternative-rejected';
  finalDate?: string;
  finalTime?: string;
}
