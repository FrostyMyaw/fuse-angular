import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Subject, combineLatest, takeUntil } from 'rxjs';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { DashboardService } from 'app/modules/dashboard/data-access/dashboard.service';
import { TeamMember, Transaction } from 'app/modules/dashboard/models/dashboard.models';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { trigger, transition, style, animate } from '@angular/animations';

// Extend Transaction locally to allow optional attendees until backend/service provides it
// When backend is ready and returns attendees, remove this local type and rely on the shared model.
// type BackendTransaction = Transaction & { attendees: string[] }; // <-- Example backend-ready type

type TxWithAttendees = Transaction & { attendees?: string[] };

// Display only month and year in the date input for this component
export const MONTH_YEAR_FORMATS = {
  parse: { dateInput: 'MMM yyyy' },
  display: {
    dateInput: 'MMM yyyy',
    monthYearLabel: 'MMM yyyy',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM yyyy',
  },
};

@Component({
  selector: 'app-my-transactions',
  templateUrl: './my-transactions.component.html',
  styleUrls: ['./my-transactions.component.scss'],
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMATS }],
  animations: [
    trigger('slideInOnEnter', [
      transition(':enter', [
        style({ transform: 'translateY(8px)', opacity: 0 }),
        animate('200ms 20ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
      ])
    ])
  ],
})
export class MyTransactionsComponent implements OnInit, OnDestroy {
  private _destroy$ = new Subject<void>();

  user?: User;
  teamMembers: TeamMember[] = [];

  // Current selected month (defaults to current month)
  selectedDate: Date = new Date();
  // Max date for datepicker (blocks future months)
  readonly today: Date = new Date();

  // All transactions loaded for the visible month (with attendees synthesized if missing)
  allTransactions: TxWithAttendees[] = [];
  // Transactions where current user is involved (payer or attendee)
  myTransactions: TxWithAttendees[] = [];

  constructor(
    private userService: UserService,
    private dashboardService: DashboardService,
  ) {}

  ngOnInit(): void {
    // Load user and team members first, then transactions for the current month
    combineLatest([
      this.userService.user$,
      this.dashboardService.getTeamMembers(),
    ])
      .pipe(takeUntil(this._destroy$))
      .subscribe(([u, members]) => {
        this.user = u || undefined;
        this.teamMembers = members || [];
        // initial load for current month
        this.loadFor(this.selectedDate.getFullYear(), this.selectedDate.getMonth());
      });
  }

  // Load transactions for a specific year and month
  private loadFor(year: number, month: number): void {
    this.dashboardService
      .getTransactions(year, month)
      .pipe(takeUntil(this._destroy$))
      .subscribe((tx) => {
        // Normalize dates and enrich with attendees if missing
        const normalized: TxWithAttendees[] = (tx || []).map((t, idx) => {
          const date = typeof t.date === 'string' ? new Date(t.date) : t.date;

          // Backend-ready path (uncomment when API provides attendees):
          // const attendees = (t as BackendTransaction).attendees ?? [];

          // Mock fallback: synthesize attendees using team members so UI matches Dashboard
          const attendees = this.buildAttendees(t.name, idx);

          return { ...t, date, attendees } as TxWithAttendees;
        });

        this.allTransactions = normalized;

        const me = this.displayName;
        this.myTransactions = this.allTransactions
          .filter((t) => this.isInvolved(me, t))
          .sort((a, b) => (b.date as Date).getTime() - (a.date as Date).getTime());
      });

    // Optional: Replace the above block with real ASP.NET backend call when ready (plug-and-play)
    // Example using ProfileApiService:
    // const ac = new AbortController();
    // this.profileApi
    //   .getMyTransactions({ month: month + 1, year, page: 1, pageSize: 50 }, ac.signal)
    //   .pipe(takeUntil(this._destroy$))
    //   .subscribe({
    //     next: (res) => {
    //       const items = res.items || [];
    //       const normalized = items.map((t, idx) => ({
    //         ...t,
    //         name: t.payerName,
    //         date: new Date(t.date),
    //       })) as TxWithAttendees[];
    //       this.allTransactions = normalized;
    //       const me = this.displayName;
    //       this.myTransactions = this.allTransactions
    //         .filter((t) => this.isInvolved(me, t))
    //         .sort((a, b) => (b.date as Date).getTime() - (a.date as Date).getTime());
    //     },
    //     error: (e) => console.error('Load transactions failed', e),
    //   });
  }

  // Datepicker handlers for month/year selection (with future-month guard)
  private isFutureYearMonth(y: number, m: number): boolean {
    const now = new Date();
    return y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth());
  }

  chosenYearHandler(normalizedYear: Date): void {
    const d = new Date(this.selectedDate);
    d.setFullYear(normalizedYear.getFullYear());

    // Clamp month if selected year is current and month would be in the future
    const now = new Date();
    if (this.isFutureYearMonth(d.getFullYear(), d.getMonth())) {
      d.setMonth(now.getMonth());
    }

    this.selectedDate = d;
  }

  chosenMonthHandler(normalizedMonth: Date, datepicker?: any): void {
    const y = this.selectedDate.getFullYear();
    const m = normalizedMonth.getMonth();

    // Block future months
    if (this.isFutureYearMonth(y, m)) {
      if (datepicker && typeof datepicker.close === 'function') {
        datepicker.close();
      }
      return;
    }

    const d = new Date(this.selectedDate);
    d.setMonth(m);
    this.selectedDate = d;

    // Reload for new month
    this.loadFor(this.selectedDate.getFullYear(), this.selectedDate.getMonth());

    // Close picker if provided
    if (datepicker && typeof datepicker.close === 'function') {
      datepicker.close();
    }
  }

  onMonthInputChange(date: Date | null): void {
    if (!date) return;
    const y = date.getFullYear();
    const m = date.getMonth();
    const now = new Date();
    const safeDate = this.isFutureYearMonth(y, m)
      ? new Date(now.getFullYear(), now.getMonth(), 1)
      : new Date(date);

    this.selectedDate = safeDate;
    this.loadFor(this.selectedDate.getFullYear(), this.selectedDate.getMonth());
  }

  private isInvolved(me: string, t: TxWithAttendees): boolean {
    if (!me) return false;
    if (t.name === me) return true; // payer
    if (Array.isArray(t.attendees)) return t.attendees.includes(me);
    return false;
  }

  private buildAttendees(payer: string, seed: number): string[] {
    // Use team members to construct a deterministic list of up to 2 attendees different from payer
    const others = this.teamMembers.map((m) => m.name).filter((n) => n && n !== payer);
    if (others.length === 0) return [];

    const a1 = others[(seed + 1) % others.length];
    const a2 = others.length > 1 ? others[(seed + 3) % others.length] : undefined;
    const unique = new Set([a1, a2].filter(Boolean) as string[]);
    return Array.from(unique);
  }

  get displayName(): string {
    return this.user?.name || this.user?.email || '';
  }

  // Utility: round to 2 decimals
  private round2(n: number): number {
    return Math.round(n * 100) / 100;
  }

  // Unique participant names (payer + attendees)
  private participantsOf(t: TxWithAttendees): string[] {
    const set = new Set<string>();
    if (t.name) set.add(t.name);
    (t.attendees || []).forEach((a) => a && set.add(a));
    return Array.from(set);
  }

  // Per-person share based on total amount and participant count
  private perPersonShare(t: TxWithAttendees): number {
    const count = this.participantsOf(t).length || 1;
    return this.round2((t.amount || 0) / count);
  }

  // Net delta for current user
  // - If payer: + (total - own share)
  // - If attendee: - (own share)
  private deltaFor(me: string, t: TxWithAttendees): number {
    if (!me) return 0;
    const share = this.perPersonShare(t);
    if (t.name === me) {
      return this.round2((t.amount || 0) - share);
    }
    if ((t.attendees || []).includes(me)) {
      return this.round2(-share);
    }
    return 0;
  }

  // Sign is based on computed delta
  getSignFor(t: TxWithAttendees): '+' | '-' {
    const d = this.deltaFor(this.displayName, t);
    return d >= 0 ? '+' : '-';
  }

  // Absolute amount with currency can be shown via template using getAbsDelta; this returns a string with sign and 2 decimals
  amountWithSign(t: TxWithAttendees): string {
    const d = this.deltaFor(this.displayName, t);
    const sign = d >= 0 ? '+' : '-';
    return `${sign}${Math.abs(d).toFixed(2)}`;
  }

  // For templates using currency pipe without double sign
  getSignedDelta(t: TxWithAttendees): number {
    return this.deltaFor(this.displayName, t);
  }

  getAbsDelta(t: TxWithAttendees): number {
    const d = this.deltaFor(this.displayName, t);
    return Math.abs(d);
  }

  // Match Dashboard: payer + attendees unique, preserving first occurrence order
  getLunchersFor(t: TxWithAttendees): string[] {
    const set = new Set<string>();
    if (t.name) set.add(t.name);
    (t.attendees || []).forEach((a) => a && set.add(a));
    return Array.from(set);
  }

  getMemberByName = (name: string) => {
    const tm = this.teamMembers.find((m) => m.name === name);
    if (!tm) {
      return name ? { name, email: this.buildEmailFromName(name) } : null;
    }
    // Enrich with a best-effort email so hover-list can display it
    return { ...tm, email: this.buildEmailFromName(tm.name) };
  };

  private buildEmailFromName(name: string): string {
    const domain = (this.user?.email?.split('@')[1]) || 'example.com';
    const slug = (name || '').toLowerCase().replace(/[^a-z0-9\s]/g, '').trim().replace(/\s+/g, '.');
    // Fallback if slug becomes empty
    return (slug ? `${slug}@${domain}` : this.user?.email || `user@${domain}`);
  }

  getInitialsFromName(name: string): string {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p.charAt(0).toUpperCase())
      .join('');
    return initials || name.charAt(0).toUpperCase();
  }

  trackByTransaction(index: number, t: TxWithAttendees): string {
    const time = t.date instanceof Date ? t.date.getTime() : new Date(t.date).getTime();
    return `${time}_${t.name}_${t.amount}`;
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }
}
