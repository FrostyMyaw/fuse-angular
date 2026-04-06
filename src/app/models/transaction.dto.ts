export interface TransactionDto {
  id: string;
  amount: number; // major units per backend contract
  currency: string;
  date: string; // ISO string
  category?: string;
  description?: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
