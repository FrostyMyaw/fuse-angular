import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
// import { HttpClient } from '@angular/common/http'; // Uncomment when backend is ready
// import { map } from 'rxjs/operators'; // Uncomment if needed
import { environment } from '../../../../environments/environment';

export type TeamMember = { name: string; balance: number; lastPaid?: Date | string };
export type AddTransactionPayload = {
  payer: string;
  amount: number;
  date: Date | string;
  note?: string;
  attendees: string[];
  split: { sharePerPerson: number; payerDelta: number; attendeeDelta: number };
};

@Injectable({ providedIn: 'root' })
export class PayPaidService {
  private readonly base = `${environment.apiBaseUrl}/pay-paid`;
  // private http = inject(HttpClient); // Uncomment when backend is ready

  getTeamMembers(): Observable<TeamMember[]> {
    // Real call (uncomment later):
    // return this.http.get<TeamMember[]>(`${this.base}/team`);

    // Mock fallback
    const mock: TeamMember[] = [
      { name: 'Alex Johnson', balance: -24.5, lastPaid: new Date(2025, 9, 2) },
      { name: 'Bianca Lee', balance: 15.25, lastPaid: new Date(2025, 8, 28) },
      { name: 'Carlos Ramirez', balance: -42.1, lastPaid: new Date(2025, 9, 1) },
      { name: 'Dana Sato', balance: 8.0, lastPaid: new Date(2025, 8, 30) },
    ];
    return of(mock);
  }

  addTransaction(payload: AddTransactionPayload): Observable<{ ok: true }>{
    // Real call (uncomment later):
    // return this.http.post<{ ok: true }>(`${this.base}/transactions`, payload);

    // Mock fallback
    console.log('Mock PayPaid.addTransaction', payload);
    return of({ ok: true });
  }
}
