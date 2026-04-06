import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from 'app/core/user/user.service';
import { PayPaidService } from '../../data-access/pay-paid.service';
import { TeamMember } from '../../../dashboard/models/dashboard.models';
import { TeamStore } from 'app/core/team/team.store';
import { fuseAnimations } from '@fuse/animations';
import { trigger, transition, style, animate, query, stagger, animateChild } from '@angular/animations';
import { FuseConfirmationService } from '@fuse/services/confirmation/confirmation.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-pay-paid-edit-transaction',
  templateUrl: './edit-transaction.component.html',
  styleUrls: ['./edit-transaction.component.scss'],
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
export class EditTransactionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private userService = inject(UserService);
  private payPaid = inject(PayPaidService);
  private teamStore = inject(TeamStore);
  private confirm = inject(FuseConfirmationService);

  form!: FormGroup;
  payerName = 'Alex Johnson';
  team: TeamMember[] = [];
  allMembers: TeamMember[] = [];
  selectableTeam: TeamMember[] = [];
  // Maximum selectable date (today); prevents choosing future dates
  today: Date = new Date();
  private lastTeamSnapshot: any[] = [];
  // Animation key to retrigger container animations on init
  cardsKey = 0;

  txId: string | null = null;
  originalTx: any;

  ngOnInit(): void {
    // Get payer from user service (same as add page)
    this.userService.user$.subscribe((u: any) => {
      if (u?.name) this.payerName = u.name;
    });

    // Build the form (same structure as AddTransaction)
    this.form = this.fb.group({
      payer: [this.payerName, Validators.required],
      amount: [null, [Validators.required, Validators.min(0.01)]],
      attendees: [[] as string[], []],
      note: [''],
      date: [new Date(), Validators.required],
    });

    // Keep payerName in sync with form and recompute filters when payer changes
    this.form.get('payer')!.valueChanges.subscribe((name: string) => {
      const prevPayer = this.payerName;
      this.payerName = name;

      // Ensure the full lunch group stays intact: add previous payer to attendees, remove new payer
      const attendeesSet = new Set<string>((this.form.get('attendees')?.value as string[]) || []);
      if (prevPayer) attendeesSet.add(prevPayer);
      if (name) attendeesSet.delete(name);
      this.form.get('attendees')?.setValue(Array.from(attendeesSet), { emitEvent: false });

      this.applyPayerFilter();
      this.recomputeSelectableTeam();
    });

    // Load team options (active only) from TeamStore; exclude payer for attendee list
    this.teamStore.active$.subscribe((members) => {
      this.allMembers = members || [];
      this.applyPayerFilter();
    });

    // Read id from route
    this.txId = this.route.snapshot.paramMap.get('id');

    // Prefer the transaction passed in router state (dashboard already provides it)
    const nav = this.router.getCurrentNavigation();
    const stateTx = nav?.extras?.state?.['tx'];
    if (stateTx) {
      this.originalTx = stateTx;
      this.prefillFormFromTx(stateTx);
    } else if (this.txId) {
      // Placeholder: If backend available, fetch by id here
      // this.payPaid.getTransactionById(this.txId).subscribe(tx => {
      //   this.originalTx = tx;
      //   this.prefillFormFromTx(tx);
      // });
    }

    // Keep selectable attendees list in sync with team and form selections
    this.teamStore.team$.subscribe((team: any[]) => {
      this.lastTeamSnapshot = team || [];
      this.recomputeSelectableTeam();
    });
    this.form.get('attendees')?.valueChanges.subscribe(() => this.recomputeSelectableTeam());

    // Trigger initial cards animation on first render (ensures DOM is ready)
    setTimeout(() => {
      this.cardsKey++;
    });
  }

  private prefillFormFromTx(tx: any): void {
    this.payerName = tx?.name || this.payerName;
    this.form.patchValue({
      payer: this.payerName,
      amount: tx?.amount ?? null,
      date: tx?.date ? new Date(tx.date) : new Date(),
      attendees: tx?.attendees || [],
      note: tx?.note || '',
    });
    this.applyPayerFilter();
  }

  // Helpers like in AddTransaction
  get amount(): number { return Number(this.form.get('amount')?.value || 0); }
  get attendeeCount(): number { return (this.form.get('attendees')?.value as string[])?.length || 0; }
  get sharePerPerson(): number { const c = 1 + this.attendeeCount; return c > 0 ? this.round2(this.amount / c) : 0; }
  get payerDelta(): number { return this.round2(this.amount - this.sharePerPerson); }
  get attendeeDelta(): number { return -this.sharePerPerson; }

  submit(): void {
    if (this.form.invalid) return;

    const attendees = this.form.get('attendees')?.value as string[];
    const payer = this.form.get('payer')?.value as string;
    const payload = {
      payer,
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

    // Placeholder for real update call
    // this.payPaid.updateTransaction(this.txId!, payload).subscribe(() => {
    //   this.router.navigate(['/dashboard'], { state: { updatedTxId: this.txId, updated: payload } });
    // });

    console.log('Mock update transaction', { id: this.txId, payload });
    this.router.navigate(['/dashboard'], { state: { updatedTxId: this.txId, updated: payload } });
  }

  private round2(n: number): number { return Math.round(n * 100) / 100; }

  private applyPayerFilter(): void {
    const currentPayer = this.form?.get('payer')?.value || this.payerName;
    this.team = (this.allMembers || []).filter((m) => m.name !== currentPayer);
    const attendees = (this.form.get('attendees')?.value as string[] || []).filter(n => n !== currentPayer);
    this.form.get('attendees')?.setValue(attendees, { emitEvent: false });
  }

  resolveMember = (name: string) => (this.allMembers || []).find(m => m.name === name) || ({ name } as TeamMember);

  private recomputeSelectableTeam(): void {
    const current = new Set<string>((this.form.get('attendees')?.value as string[]) || []);
    const team = this.lastTeamSnapshot || [];
    const active = team.filter((m: any) => !m.disabled);
    const existingDisabled = team.filter((m: any) => m.disabled && current.has(m.name));
    const merged = [...active, ...existingDisabled].filter((m: any, i: number, arr: any[]) => arr.findIndex((x: any) => x.name === m.name) === i);
    const currentPayer = this.form?.get('payer')?.value || this.payerName;
    this.selectableTeam = (merged as TeamMember[]).filter(m => m.name !== currentPayer);
  }

  getInitials(n: string): string {
    const parts = (n || '').trim().split(/\s+/).slice(0, 2);
    return parts.map(p => p.charAt(0).toUpperCase()).join('');
  }

  async deleteTransaction(): Promise<void> {
    const fallback = {
      name: this.payerName,
      date: this.form?.get('date')?.value,
      amount: Number(this.form?.get('amount')?.value || 0),
    };
    const tx: any = this.originalTx || fallback;

    const date: Date = tx.date instanceof Date ? tx.date : new Date(tx.date);
    const dateStr = isNaN(date.getTime()) ? String(tx.date) : date.toLocaleString();

    const ref = this.confirm.open({
      title: 'Delete transaction',
      message: `Are you sure you want to delete the transaction by ${tx.name} on ${dateStr}?`,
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

    this.router.navigate(['/dashboard'], {
      state: { deletedTxId: this.txId, deleted: tx },
    });
  }
}
