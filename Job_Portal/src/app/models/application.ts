export interface Application {
  id?: number;
  company: string;
  position: string;
  status: 'Applied' | 'Interview' | 'Offer' | 'Rejected';
  date: string;
  interview_stage?: string;
  notes?: string;
  interview_date?: string;
  interview_time?: string;

}