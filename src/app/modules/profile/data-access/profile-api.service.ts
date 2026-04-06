import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from 'app/core/api/api.client';

// --- Types ---
export interface ProfileDto {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string | null;
}

export interface UpdateProfileRequest {
  name?: string;
  avatarUrl?: string | null;
}

export interface TransactionDto {
  id: string;
  payerUserId: string;
  payerName: string;
  amount: number; // positive decimal
  date: string;   // ISO date
  attendees: string[]; // user IDs or names depending on your API
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * Profile backend API wired to the centralized ApiClient.
 * NOTE: Paths are relative to API_BASE_URL; do NOT prefix with '/api'.
 */
@Injectable({ providedIn: 'root' })
export class ProfileApiService {
  constructor(private readonly api: ApiClient) {}

  // GET /profile/me — returns the current user profile
  getMyProfile(signal?: AbortSignal): Observable<ProfileDto> {
    return this.api.get<ProfileDto>('/profile/me', { signal });
  }

  // PUT /profile — update profile (name/avatar). Returns updated profile.
  updateMyProfile(payload: UpdateProfileRequest, signal?: AbortSignal): Observable<ProfileDto> {
    return this.api.put<ProfileDto>('/profile', payload, { signal });
  }

  // GET /transactions/my?month=&year=&page=&pageSize=
  // Returns paged transactions for the current user.
  getMyTransactions(
    params: { month?: number; year?: number; page?: number; pageSize?: number },
    signal?: AbortSignal
  ): Observable<PagedResult<TransactionDto>> {
    return this.api.get<PagedResult<TransactionDto>>('/transactions/my', { params, signal });
  }
}
