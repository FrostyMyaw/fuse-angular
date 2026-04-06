import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
// import { HttpClient } from '@angular/common/http'; // Uncomment when backend is ready
// import { map } from 'rxjs/operators'; // Uncomment if you use transformations on responses
import { environment } from '../../../../environments/environment';
import { PeriodKey, SummaryResponse, TeamMember, Transaction } from '../models/dashboard.models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly base = `${environment.apiBaseUrl}/dashboard`;

  // constructor(private http: HttpClient) {} // Uncomment when backend is ready

  // Summary (balance + spentByPeriod)
  getSummary(_period: PeriodKey): Observable<SummaryResponse> {
    // Real call (uncomment when backend is ready):
    // return this.http.get<SummaryResponse>(`${this.base}/summary`, { params: { period } });

    // Mock fallback for now (designing UI):
    const mock: SummaryResponse = {
      balance: 2500.0,
      spentByPeriod: { week: 120.5, month: 540.75, year: 7320.2 },
    };
    return of(mock);
  }

  // Team members with balances
  getTeamMembers(): Observable<TeamMember[]> {
    // Real call (uncomment later):
    // return this.http.get<TeamMember[]>(`${this.base}/team`);

    // Mock fallback – use the same full dataset as the dashboard page
    const mock: TeamMember[] = [
      { name: 'Alex Johnson', email: 'alex.johnson@example.com', balance: -24.5, lastPaid: new Date(2025, 9, 2) },
      { name: 'Bianca Lee', email: 'bianca.lee@example.com', balance: 15.25, lastPaid: new Date(2025, 8, 28) },
      { name: 'Carlos Ramirez', email: 'carlos.ramirez@example.com', balance: -12.1, lastPaid: new Date(2025, 9, 1) },
      { name: 'Dana Sato', email: 'dana.sato@example.com', balance: 8.0, lastPaid: new Date(2025, 8, 30) },
      { name: 'Ethan Patel', email: 'ethan.patel@example.com', balance: 3.75, lastPaid: new Date(2025, 8, 26) },
      { name: 'Fatima Nguyen', email: 'fatima.nguyen@example.com', balance: -5.5, lastPaid: new Date(2025, 9, 3) },
      { name: 'Gabriel Costa', email: 'gabriel.costa@example.com', balance: 12.0, lastPaid: new Date(2025, 8, 24) },
      { name: 'Hana Müller', email: 'hana.mueller@example.com', balance: -18.4, lastPaid: new Date(2025, 9, 4) },
      { name: 'Ivan Petrov', email: 'ivan.petrov@example.com', balance: 21.9, lastPaid: new Date(2025, 8, 22) },
    ];
    return of(mock);
  }

  // Transactions for a given month/year
  getTransactions(year: number, month: number): Observable<Transaction[]> {
    // Real call example (uncomment later):
    // return this.http
    //   .get<Transaction[]>(`${this.base}/transactions`, { params: { year, month } })
    //   .pipe(
    //     map(list => list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()))
    //   );

    // Guard: if requested month/year is in the future, return empty set (no future mock data)
    const now = new Date();
    const isFuture = year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth());
    if (isFuture) {
      return of([]);
    }

    // Mock fallback: generate similar to current mock builder
    const members = ['Alex Johnson', 'Bianca Lee', 'Carlos Ramirez', 'Dana Sato'];
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const maxDay = (year === now.getFullYear() && month === now.getMonth()) ? now.getDate() : daysInMonth;
    const count = Math.max(36, maxDay);
    const arr: Transaction[] = [];
    for (let i = 0; i < count; i++) {
      const day = (i % maxDay) + 1;
      const hour = 12;
      const minute = (i * 7) % 60;
      const name = members[i % members.length];
      const baseAmounts = [18, 22, 25, 30, 35, 40, 45];
      const amount = baseAmounts[i % baseAmounts.length] + ((i % 3) * 1.5);
      arr.push({ name, date: new Date(year, month, day, hour, minute), amount: Math.round(amount * 100) / 100 });
    }
    return of(arr.sort((a, b) => new Date(b.date as any).getTime() - new Date(a.date as any).getTime()));
  }
}
