import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from 'app/core/api/api.client';

export interface SignInRequest { email: string; password: string; }
export interface SignInResponse { accessToken: string; refreshToken: string; }
export interface RefreshRequest { refreshToken: string; }

/**
 * Production-ready Auth API. Plug-and-play: safe to keep unused until backend is ready.
 * Overwrites any previous API-related comments with this one.
 */
@Injectable({ providedIn: 'root' })
export class AuthApiService {
  constructor(private readonly api: ApiClient) {}

  // POST /auth/sign-in
  signIn(payload: SignInRequest, signal?: AbortSignal): Observable<SignInResponse> {
    return this.api.post('/auth/sign-in', payload, { signal });
  }

  // POST /auth/refresh
  refresh(payload: RefreshRequest, signal?: AbortSignal): Observable<SignInResponse> {
    return this.api.post('/auth/refresh', payload, { signal });
  }

  // POST /auth/sign-out
  signOut(signal?: AbortSignal): Observable<void> {
    return this.api.post('/auth/sign-out', {}, { signal });
  }
}
