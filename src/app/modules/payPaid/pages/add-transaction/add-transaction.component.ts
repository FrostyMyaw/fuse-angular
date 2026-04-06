import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from 'app/core/user/user.service';
import { PayPaidService } from '../../data-access/pay-paid.service';
import { TeamMember } from '../../../dashboard/models/dashboard.models';
import { TeamStore } from 'app/core/team/team.store';
import { fuseAnimations } from '@fuse/animations';
import { trigger, transition, style, animate, query, stagger, animateChild } from '@angular/animations';

@Component({
  selector: 'app-pay-paid-add-transaction',
  templateUrl: './add-transaction.component.html',
  styleUrls: ['./add-transaction.component.scss'],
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
  ],
})
export class AddTransactionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private userService = inject(UserService);
  private payPaid = inject(PayPaidService);
  private teamStore = inject(TeamStore);

  form!: FormGroup;
  payerName = 'Alex Johnson'; // default while backend/user service mocked
  team: TeamMember[] = [];
  allMembers: TeamMember[] = [];
  // Maximum selectable date (today); prevents choosing future dates
  today: Date = new Date();
  // Animation key to retrigger container animations on init
  cardsKey = 0;

  ngOnInit(): void {
    // Subscribe to current user name (set by AuthService mock)
    this.userService.user$.subscribe((u: any) => {
      if (u?.name) {
        this.payerName = u.name;
        this.applyPayerFilter();
      }
    });

    this.form = this.fb.group({
      amount: [null, [Validators.required, Validators.min(0.01)]],
      attendees: [[] as string[], []], // select teammates who joined (exclude payer)
      note: [''],
      date: [new Date(), Validators.required],
    });

    // Load team from TeamStore (active only) to enforce disabled rules across app
    this.teamStore.active$.subscribe((members) => {
      this.allMembers = members || [];
      this.applyPayerFilter();
    });

    // Trigger initial cards animation on first render (ensures DOM is ready)
    setTimeout(() => {
      this.cardsKey++;
    });
  }

  // Convenience getters
  get amount(): number {
    return Number(this.form.get('amount')?.value || 0);
  }

  get attendeeCount(): number {
    const attendees = this.form.get('attendees')?.value as string[];
    return attendees?.length || 0;
  }

  // Equal split among payer + attendees (payer also ate)
  get sharePerPerson(): number {
    const consumers = 1 + this.attendeeCount;
    return consumers > 0 ? this.round2(this.amount / consumers) : 0;
  }

  // Payer credited by others' shares
  get payerDelta(): number {
    return this.round2(this.amount - this.sharePerPerson);
  }

  // Each attendee owes their share (negative delta)
  get attendeeDelta(): number {
    return -this.sharePerPerson;
  }

  submit(): void {
    if (this.form.invalid) return;

    const attendees = this.form.get('attendees')?.value as string[];
    const payload = {
      payer: this.payerName,
      amount: this.amount,
      date: this.form.get('date')?.value,
      note: this.form.get('note')?.value,
      attendees,
      split: {
        sharePerPerson: this.sharePerPerson,
        payerDelta: this.payerDelta,
        attendeeDelta: this.attendeeDelta,
      },
    };

    // Backend-ready: when API is live, uncomment real Http in service.
    this.payPaid.addTransaction(payload).subscribe(() => {
      // After saving, navigate back to dashboard (or adjust destination as needed)
      this.router.navigate(['/dashboard'], { state: { newTx: payload } });
    });

    // If you want to avoid even calling the mock:
    // this.router.navigate(['/dashboard'], { state: { newTx: payload } });
  }

  private round2(n: number): number {
    return Math.round(n * 100) / 100;
  }

  private applyPayerFilter(): void {
    this.team = (this.allMembers || []).filter((m) => m.name !== this.payerName);
    const attendees = (this.form.get('attendees')?.value as string[] || []).filter(n => n !== this.payerName);
    this.form.get('attendees')?.setValue(attendees, { emitEvent: false });
  }

  onPayerChange(name: string): void {
    this.payerName = name;
    this.applyPayerFilter();
  }

  resolveMember = (name: string) => (this.allMembers || []).find(m => m.name === name) || ({ name } as TeamMember);

  getInitials(n: string): string {
    const parts = (n || '').trim().split(/\s+/).slice(0, 2);
    return parts.map(p => p.charAt(0).toUpperCase()).join('');
  }
}
