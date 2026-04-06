import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse } from '../../models/user.dto';
import { TokenStoreService } from '../auth/token-store.service';
import { ApiClient } from './api.client';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly api = inject(ApiClient);
  private readonly tokenStore = inject(TokenStoreService);

  // TODO: Enable when backend is ready
  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/auth/login', payload).pipe(
      tap(res => this.tokenStore.setToken(res.accessToken))
    );
  }

  logout(): Observable<void> {
    return this.api.post<void>('/auth/logout', undefined);
  }
}
