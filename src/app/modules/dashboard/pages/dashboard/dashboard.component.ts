import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { fuseAnimations } from '@fuse/animations';
import { trigger, transition, style, animate, query, stagger, animateChild } from '@angular/animations';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { FuseConfirmationService } from '@fuse/services/confirmation/confirmation.service';
import { firstValueFrom } from 'rxjs';
// import { DashboardService } from '../../data-access/dashboard.service'; // Uncomment when backend is ready
// import { PeriodKey, TeamMember, Transaction } from '../../models/dashboard.models'; // Types from shared models

type PeriodKey = 'week' | 'month' | 'year';

type TeamMember = {
  name: string;
  email?: string;
  avatarUrl?: string;
  balance: number; // positive = overpaid (credit), negative = owes
  lastPaid?: Date;
};

type Transaction = {
  name: string;
  date: Date;
  amount: number;
  attendees?: string[]; // attendees other than payer
};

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
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: MAT_DATE_FORMATS, useValue: MONTH_YEAR_FORMATS }],
  animations: [
    ...fuseAnimations,

    // Stagger the appearance of child cards
    trigger('cardsStagger', [
      transition(':enter', [
        query(
          '@cardFadeIn',
          [
            stagger(120, [
              animateChild(),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),

    // Single card animation: fade in + slide up (with configurable delay per card)
    trigger('cardFadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(16px)' }),
        animate('280ms {{delay}} ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ], { params: { delay: '40ms' } }),
    ]),

    // Existing row animation for list items
    trigger('slideInOnEnter', [
      transition(':enter', [
        style({ transform: 'translateY(8px)', opacity: 0 }),
        animate('200ms 20ms ease-out', style({ transform: 'translateY(0)', opacity: 1 }))
      ])
    ]),
  ],
})
export class DashboardComponent implements OnInit {
  constructor(private confirm: FuseConfirmationService) {
    // Initialize displayed transactions with the first chunk
    this.resetInfiniteScroll();
    // Initialize team members infinite scroll
    this.resetMembersInfiniteScroll();
  }
  // constructor(private dashboardApi: DashboardService) {}
  //
  // ngOnInit(): void {
  //   // fetch summary
  //   // this.dashboardApi.getSummary(this.selectedPeriod).subscribe((summary) => {
  //   //   this.balance = summary.balance;
  //   //   this.spentByPeriod = summary.spentByPeriod;
  //   // });
  //   //
  //   // // fetch team members
  //   // this.dashboardApi.getTeamMembers().subscribe((members) => {
  //   //   this.teamMembers = members.map(m => ({
  //   //     ...m,
  //   //     lastPaid: m.lastPaid ? new Date(m.lastPaid) : undefined,
  //   //   })) as any;
  //   // });
  //   //
  //   // // fetch transactions for month of selectedDate
  //   // const y = this.selectedDate.getFullYear();
  //   // const m = this.selectedDate.getMonth();
  //   // this.dashboardApi.getTransactions(y, m).subscribe((tx) => {
  //   //   this.transactions = (tx as any).map((t: any) => ({
  //   //     ...t,
  //   //     date: new Date(t.date),
  //   //   }));
  //   // });
  // }
  // Current account balance (mock value)
  balance = 2500.0;

  ngOnInit(): void {
    // Trigger initial cards animation on first render (ensures DOM is ready)
    setTimeout(() => {
      this.cardsKey++;
    });
  }

  // Date selection for daily view
  selectedDate: Date = new Date();
  // Max date for datepicker (blocks future months/days)
  readonly today: Date = new Date();

  // Period selection for expense tracking
  periods: { key: PeriodKey; label: string }[] = [
    { key: 'week', label: 'This Week' },
    { key: 'month', label: 'This Month' },
    { key: 'year', label: 'This Year' },
  ];
  selectedPeriod: PeriodKey = 'week';
  // Animation key to retrigger container animations on init and on period change
  cardsKey = 0;

  onPeriodChange(period: PeriodKey): void {
    this.selectedPeriod = period;
    // bump key to retrigger cards container enter animation
    this.cardsKey++;
  }

  // Mock spent amounts by period
  spentByPeriod: Record<PeriodKey, number> = {
    week: 120.5,
    month: 540.75,
    year: 7320.2,
  };

  // Mock team members and balances
  teamMembers: TeamMember[] = [
    { name: 'Alex Johnson', email: 'alex.johnson@example.com', avatarUrl: undefined, balance: -24.5, lastPaid: new Date(2025, 9, 2) },
    { name: 'Bianca Lee', email: 'bianca.lee@example.com', avatarUrl: undefined, balance: 15.25, lastPaid: new Date(2025, 8, 28) },
    { name: 'Carlos Ramirez', email: 'carlos.ramirez@example.com', avatarUrl: undefined, balance: -12.1, lastPaid: new Date(2025, 9, 1) },
    { name: 'Dana Sato', email: 'dana.sato@example.com', avatarUrl: undefined, balance: 8.0, lastPaid: new Date(2025, 8, 30) },
    { name: 'Ethan Patel', email: 'ethan.patel@example.com', avatarUrl: undefined, balance: 3.75, lastPaid: new Date(2025, 8, 26) },
    { name: 'Fatima Nguyen', email: 'fatima.nguyen@example.com', avatarUrl: undefined, balance: -5.5, lastPaid: new Date(2025, 9, 3) },
    { name: 'Gabriel Costa', email: 'gabriel.costa@example.com', avatarUrl: undefined, balance: 12.0, lastPaid: new Date(2025, 8, 24) },
    { name: 'Hana Müller', email: 'hana.mueller@example.com', avatarUrl: undefined, balance: -18.4, lastPaid: new Date(2025, 9, 4) },
    { name: 'Ivan Petrov', email: 'ivan.petrov@example.com', avatarUrl: undefined, balance: 21.9, lastPaid: new Date(2025, 8, 22) },
  ];

  // Sorted view: lowest balance first; tie-break by name for stability
  get teamMembersSorted(): TeamMember[] {
    return [...this.teamMembers].sort((a, b) => {
      if (a.balance === b.balance) {
        return a.name.localeCompare(b.name);
      }
      return a.balance - b.balance;
    });
  }

  // Mock transaction history (many payments for testing scroll)
  transactions: Transaction[] = this.buildMockTransactions();

  // Infinite scroll state (transactions)
  displayedTransactions: Transaction[] = [];
  isLoadingMore = false;
  endReached = false;
  private monthsLoaded = 0; // how many months (from selectedDate backwards) have been loaded

  // Infinite scroll state (team members)
  displayedMembers: TeamMember[] = [];
  isLoadingMoreMembers = false;
  endReachedMembers = false;
  private membersLoaded = 0;
  private readonly membersPageSize = 10;


  // Reset and load from the month of current selectedDate
  resetInfiniteScroll(): void {
    this.displayedTransactions = [];
    this.isLoadingMore = false;
    this.endReached = false;
    this.monthsLoaded = 0;
    // Load at least one month to fill viewport
    this.loadMore(2);
  }

  // Load more transactions month by month going backwards in time
  loadMore(monthsToLoad: number = 1): void {
    if (this.isLoadingMore || this.endReached) return;
    this.isLoadingMore = true;

    const oldest = this.getOldestTransactionDate();

    let loadedAny = false;
    let attempts = 0;

    while (attempts < monthsToLoad && !this.endReached) {
      const target = this.getMonthStartOffsetFromSelected(this.monthsLoaded);
      // If target month is older than oldest transaction month, stop.
      if (this.isMonthBefore(target, new Date(oldest.getFullYear(), oldest.getMonth(), 1))) {
        this.endReached = true;
        break;
      }
      const y = target.getFullYear();
      const m = target.getMonth();
      const chunk = this.transactions
        .filter(t => t.date.getFullYear() === y && t.date.getMonth() === m)
        .sort((a, b) => b.date.getTime() - a.date.getTime());
      this.monthsLoaded++;
      attempts++;
      if (chunk.length > 0) {
        this.displayedTransactions = [...this.displayedTransactions, ...chunk];
        loadedAny = true;
  }
    }

    // If we didn't load anything and we've gone past the oldest, mark end reached
    if (!loadedAny && this.isAfterSelectedBeyondOldest()) {
      this.endReached = true;
    }

    this.isLoadingMore = false;
  }

  onScrolledIndexChange(index: number): void {
    // When scrolled near the end, attempt to load more
    const threshold = 10;
    if (index > this.displayedTransactions.length - threshold) {
      this.loadMore(1);
    }
  }

  onSelectedDateChange(date: Date): void {
    // Clamp to today if a future date sneaks in via manual input/day picker
    const now = new Date();
    if (date && (date.getFullYear() > now.getFullYear() || (date.getFullYear() === now.getFullYear() && (date.getMonth() > now.getMonth() || (date.getMonth() === now.getMonth() && date.getDate() > now.getDate()))))) {
      this.selectedDate = now;
    } else {
      this.selectedDate = date;
    }
    this.resetInfiniteScroll();
  }

  // Month/year picker helpers (month-first UX like Profile)
  private isFutureYearMonth(y: number, m: number): boolean {
    const now = new Date();
    return y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth());
  }

  chosenYearHandler(normalizedYear: Date): void {
    const d = new Date(this.selectedDate);
    d.setFullYear(normalizedYear.getFullYear());
    const now = new Date();
    if (this.isFutureYearMonth(d.getFullYear(), d.getMonth())) {
      d.setMonth(now.getMonth());
    }
    this.selectedDate = d;
  }

  chosenMonthHandler(normalizedMonth: Date, datepicker?: any): void {
    const y = this.selectedDate.getFullYear();
    const m = normalizedMonth.getMonth();
    if (this.isFutureYearMonth(y, m)) {
      if (datepicker && typeof datepicker.close === 'function') {
        datepicker.close();
      }
      return;
    }
    const d = new Date(this.selectedDate);
    const lastDay = new Date(y, m + 1, 0).getDate();
    // Keep the same day index if possible, otherwise clamp to last day of month
    d.setFullYear(y, m, Math.min(d.getDate(), lastDay));
    this.selectedDate = d;
    this.resetInfiniteScroll();
    if (datepicker && typeof datepicker.close === 'function') {
      datepicker.close();
    }
  }

  // Team members list: infinite scroll handlers
  onMembersScrolledIndexChange(index: number): void {
    const threshold = 5;
    if (index > this.displayedMembers.length - threshold) {
      this.loadMoreMembers(1);
    }
  }

  resetMembersInfiniteScroll(): void {
    this.displayedMembers = [];
    this.isLoadingMoreMembers = false;
    this.endReachedMembers = false;
    this.membersLoaded = 0;
    // Load enough to fill the viewport
    this.loadMoreMembers(2);
  }

  loadMoreMembers(pages: number = 1): void {
    if (this.isLoadingMoreMembers || this.endReachedMembers) return;
    this.isLoadingMoreMembers = true;

    let attempts = 0;
    while (attempts < pages && !this.endReachedMembers) {
      const start = this.membersLoaded * this.membersPageSize;
      const sorted = this.teamMembersSorted;
      if (start >= sorted.length) {
        this.endReachedMembers = true;
        break;
      }
      const end = Math.min(start + this.membersPageSize, sorted.length);
      const chunk = sorted.slice(start, end);
      if (chunk.length > 0) {
        this.displayedMembers = [...this.displayedMembers, ...chunk];
        this.membersLoaded++;
      }
      if (end >= sorted.length) {
        this.endReachedMembers = true;
      }
      attempts++;
    }

    this.isLoadingMoreMembers = false;
  }

  trackByMember(index: number, m: TeamMember): string {
    return m.name;
  }

  private getMonthStartOffsetFromSelected(offset: number): Date {
    const base = this.selectedDate || new Date();
    return new Date(base.getFullYear(), base.getMonth() - offset, 1);
  }

  private getOldestTransactionDate(): Date {
    if (!this.transactions.length) return new Date();
    return this.transactions.reduce((min, t) => (t.date < min ? t.date : min), this.transactions[0].date);
  }

  private isMonthBefore(a: Date, b: Date): boolean {
    return a.getFullYear() < b.getFullYear() || (a.getFullYear() === b.getFullYear() && a.getMonth() < b.getMonth());
  }

  private isAfterSelectedBeyondOldest(): boolean {
    const target = this.getMonthStartOffsetFromSelected(this.monthsLoaded);
    const oldest = this.getOldestTransactionDate();
    return this.isMonthBefore(new Date(oldest.getFullYear(), oldest.getMonth(), 1), target);
  }

  private buildMockTransactions(): Transaction[] {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const members = this.teamMembers.map((m) => m.name);

    // Create a healthy number of transactions in the current month for scrolling
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const maxDay = (month === now.getMonth() && year === now.getFullYear()) ? now.getDate() : daysInMonth;
    const count = Math.max(36, maxDay); // ensure plenty of rows while clamping to today for current month
    const arr: Transaction[] = [];

    for (let i = 0; i < count; i++) {
      const day = (i % maxDay) + 1;
      const hour = 12; // lunch time
      const minute = (i * 7) % 60; // spread a bit within the hour
      const name = members[i % members.length];
      const baseAmounts = [18, 22, 25, 30, 35, 40, 45];
      const amount = baseAmounts[i % baseAmounts.length] + ((i % 3) * 1.5);
      const payer = name;
      const allOthers = members.filter(m => m !== payer);
      const attendees = allOthers.length >= 2 ? [allOthers[(i+1) % allOthers.length], allOthers[(i+3) % allOthers.length]] : allOthers;
      arr.push({ name: payer, date: new Date(year, month, day, hour, minute), amount: this.round2(amount), attendees });
    }

    // Also add a handful of transactions from the previous month to validate month filtering
    const prevMonth = (month + 11) % 12;
    const prevYear = month === 0 ? year - 1 : year;
    const prevDays = new Date(prevYear, prevMonth + 1, 0).getDate();
    for (let i = 0; i < 8; i++) {
      const day = Math.min(((i + 1) * 3), prevDays);
      const name = members[(i + 2) % members.length];
      const amount = 20 + i * 2.25;
      arr.push({ name, date: new Date(prevYear, prevMonth, day, 12, (i * 11) % 60), amount: this.round2(amount) });
    }

    // Ensure newest first
    return arr.sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  // Transactions for selected month only
  get monthlyTransactions() {
    const d = this.selectedDate || new Date();
    const y = d.getFullYear();
    const m = d.getMonth();
    return this.transactions.filter((t) => t.date.getFullYear() === y && t.date.getMonth() === m);
  }

  trackByTransaction(index: number, t: { name: string; date: Date; amount: number }) {
    return `${t.date.getTime()}_${t.name}_${t.amount}`;
  }

  get spentValue(): number {
    const now = new Date();
    const range = {
      week: () => {
        const d = new Date(now);
        const day = (d.getDay() + 6) % 7; // Monday=0
        const start = new Date(d);
        start.setDate(d.getDate() - day);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        return { start, end };
      },
      month: () => {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        return { start, end };
      },
      year: () => {
        const start = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        return { start, end };
      }
    }[this.selectedPeriod]();

    const total = this.transactions
      .filter(t => t.date >= range.start && t.date <= range.end)
      .reduce((sum, t) => sum + (t.amount || 0), 0);
    return this.round2(total);
  }

  // Total balance across all team members
  get totalBalance(): number {
    const sum = this.teamMembers.reduce((acc, m) => acc + (m.balance || 0), 0);
    return this.round2(sum);
  }

  // Average daily spend for selected period (computed from transactions)
  get avgDailySpend(): number {
    const now = new Date();
    const range = {
      week: () => {
        const d = new Date(now);
        const day = (d.getDay() + 6) % 7; // Monday=0
        const start = new Date(d);
        start.setDate(d.getDate() - day);
        start.setHours(0, 0, 0, 0);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        return { start, end };
      },
      month: () => {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        return { start, end };
      },
      year: () => {
        const start = new Date(now.getFullYear(), 0, 1);
        const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        return { start, end };
      }
    }[this.selectedPeriod]();

    const msPerDay = 24 * 3600 * 1000;
    const days = Math.max(1, Math.ceil((range.end.getTime() - range.start.getTime() + 1) / msPerDay));
    return days > 0 ? this.round2(this.spentValue / days) : 0;
  }

  // Selected period label for display
  get selectedLabel(): string {
    const p = this.periods.find((p) => p.key === this.selectedPeriod);
    return p ? p.label : '';
  }

  // Daily spend for the selected date (from transactions)
  get spentOnSelectedDate(): number {
    const d = this.selectedDate;
    return this.monthlyTransactions
      .filter(t => this.isSameDay(t.date, d))
      .reduce((sum, t) => sum + (t.amount || 0), 0);
  }

  // Balance on the selected date anchored to a consistent reference (today or end-of-month)
  get balanceOnSelectedDate(): number {
    const d = this.selectedDate;
    const now = new Date();
    const isCurrentMonth = d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();

    // Anchor to today for current month; otherwise to last day of the selected month
    const anchorDate = isCurrentMonth ? now : new Date(d.getFullYear(), d.getMonth() + 1, 0);

    const spendToAnchor = this.spendMonthToDate(anchorDate);
    const spendToSelected = this.spendMonthToDate(d);

    return this.round2(this.totalBalance - (spendToAnchor - spendToSelected));
  }

  // Compute next to pay: person with most negative balance (owes the most).
  // If no negatives exist, choose the one with the smallest positive (closest to owing next).
  get nextToPay(): TeamMember | null {
    if (!this.teamMembers || this.teamMembers.length === 0) return null;
    const negatives = this.teamMembers.filter((m) => m.balance < 0);
    if (negatives.length > 0) {
      return negatives.reduce((min, cur) => (cur.balance < min.balance ? cur : min));
    }
    // fallback: smallest balance
    return this.teamMembers.reduce((min, cur) => (cur.balance < min.balance ? cur : min));
  }

  getInitials(name: string): string {
    if (!name) return '';
    const parts = name.trim().split(/\s+/);
    const initials = parts.slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join('');
    return initials || name.charAt(0).toUpperCase();
  }

  getMemberByName(name: string): TeamMember | null {
    return this.teamMembers.find(m => m.name === name) ?? null;
  }

  // Date helpers
  private isSameDay(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  // Sum of transaction amounts in the month up to and including the given date
  private spendMonthToDate(date: Date): number {
    const y = date.getFullYear();
    const m = date.getMonth();
    const endOfDay = new Date(y, m, date.getDate(), 23, 59, 59, 999);
    return this.transactions
      .filter(t => t.date.getFullYear() === y && t.date.getMonth() === m && t.date <= endOfDay)
      .reduce((sum, t) => sum + (t.amount || 0), 0);
  }

  // Payer + attendees (unique, preserves order of first occurrence)
  getLunchersFor(t: Transaction): string[] {
    const set = new Set<string>();
    if (t.name) set.add(t.name);
    (t.attendees || []).forEach(a => a && set.add(a));
    return Array.from(set);
  }

  private mockSpentForDate(date: Date): number {
    // Deterministic pseudo-random small spend based on date
    const d = new Date(date);
    const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    const value = ((seed % 13) + (seed % 7)) * 2.5 + (seed % 3) * 1.75;
    // Clamp to a reasonable day spend
    return this.round2(Math.min(85, Math.max(0, value)));
  }

  private cumulativeMonthToDate(date: Date): number {
    const d = new Date(date);
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    let total = 0;
    for (let day = new Date(start); day <= d; day.setDate(day.getDate() + 1)) {
      total += this.mockSpentForDate(day);
    }
    return this.round2(total);
  }

  // Utility to determine number of days in selected period
  private daysInSelectedPeriod(): number {
    const now = new Date();
    switch (this.selectedPeriod) {
      case 'week':
        return 7;
      case 'month': {
        const year = now.getFullYear();
        const month = now.getMonth();
        return new Date(year, month + 1, 0).getDate();
      }
      case 'year':
        // Handle leap years minimally
        const year = now.getFullYear();
        const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
        return isLeap ? 366 : 365;
    }
  }

  private round2(n: number): number {
    return Math.round(n * 100) / 100;
  }

  async onDeleteTransaction(t: Transaction, i: number): Promise<void> {
    const dateStr = t.date instanceof Date ? t.date.toLocaleString() : String(t.date);

    const ref = this.confirm.open({
      title: 'Delete transaction',
      message: `Are you sure you want to delete the transaction by ${t.name} on ${dateStr}?`,
      icon: {
        show: true,
        name: 'heroicons_outline:trash',
        color: 'warn',
      },
      actions: {
        confirm: { show: true, label: 'Yes', color: 'warn' },
        cancel: { show: true, label: 'No' },
      },
      dismissible: true,
    });

    const result = await firstValueFrom(ref.afterClosed());
    if (result !== 'confirmed') {
      return;
    }

    // Remove from the backing array
    this.transactions = this.transactions.filter(x => x !== t);

    // Remove from the currently displayed slice as well
    this.displayedTransactions = this.displayedTransactions.filter(x => x !== t);

    // Optional: ensure the viewport can refill if needed
    // this.loadMore(1);
  }
}
