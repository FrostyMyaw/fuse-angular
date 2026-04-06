export type PeriodKey = 'week' | 'month' | 'year';

export interface TeamMember {
  name: string;
  balance: number; // positive = overpaid (credit), negative = owes
  lastPaid?: Date | string; // backend may return ISO string
  email?: string; // optional contact
}

export interface Transaction {
  name: string;
  date: Date | string; // backend may return ISO string
  amount: number;
}

export interface SummaryResponse {
  balance: number;
  spentByPeriod: Record<PeriodKey, number>;
}
