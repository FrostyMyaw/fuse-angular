import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenStoreService {
  private accessToken?: string | null;

  setToken(token: string | null) {
    this.accessToken = token;
    if (token) localStorage.setItem('access_token', token);
    else localStorage.removeItem('access_token');
  }

  getToken(): string | null {
    if (this.accessToken !== undefined) return this.accessToken;
    this.accessToken = localStorage.getItem('access_token');
    return this.accessToken;
  }

  clear() {
    this.setToken(null);
  }
}
