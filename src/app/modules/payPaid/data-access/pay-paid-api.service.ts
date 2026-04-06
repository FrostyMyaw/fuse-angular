import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from 'app/core/api/api.client';

export type TeamMember = { name: string; balance: number; lastPaid?: string };
export type AddTransactionPayload = {
  payer: string;
  amount: number;
  date: string; // ISO
  note?: string;
  attendees: string[];
  split: { sharePerPerson: number; payerDelta: number; attendeeDelta: number };
};

/**
 * PayPaid backend API (plug-and-play). Keep this unused until backend is ready, then
 * switch components from PayPaidService to this class.
 * NOTE: Paths are relative to API_BASE_URL, so do NOT prefix with '/api'.
 */
@Injectable({ providedIn: 'root' })
export class PayPaidApiService {
  constructor(private readonly api: ApiClient) {}

  // GET /pay-paid/team
  getTeamMembers(signal?: AbortSignal): Observable<TeamMember[]> {
    return this.api.get('/pay-paid/team', { signal });
  }

  // POST /pay-paid/transactions
  addTransaction(payload: AddTransactionPayload, signal?: AbortSignal): Observable<{ ok: true }> {
    return this.api.post('/pay-paid/transactions', payload, { signal });
  }

  // GET /pay-paid/transactions/:id
  getTransactionById(id: string, signal?: AbortSignal): Observable<any> {
    return this.api.get(`/pay-paid/transactions/${id}`, { signal });
  }

  // PUT /pay-paid/transactions/:id
  updateTransaction(id: string, payload: Partial<AddTransactionPayload>, signal?: AbortSignal): Observable<{ ok: true }> {
    return this.api.put(`/pay-paid/transactions/${id}`, payload, { signal });
  }
}
