// Unified API contracts for the frontend. Overwrites any previous API-related comments with this one.

export interface PagedQuery {
  page?: number;
  pageSize?: number;
  orderBy?: string;
  orderDir?: 'asc' | 'desc';
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  status: number;
  message: string;
  details?: unknown;
}
