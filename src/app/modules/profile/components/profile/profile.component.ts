import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { UserService } from 'app/core/user/user.service';
import { User } from 'app/core/user/user.types';
import { DashboardService } from 'app/modules/dashboard/data-access/dashboard.service';
import { TeamMember } from 'app/modules/dashboard/models/dashboard.models';
import { fuseAnimations } from '@fuse/animations';
import { trigger, transition, style, animate, query, stagger, animateChild } from '@angular/animations';

// Optional backend usage (plug-and-play):
// To enable real ASP.NET API calls, import the service and add it to the constructor.
// import { ProfileApiService, ProfileDto } from 'app/modules/profile/data-access/profile-api.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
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
export class ProfileComponent implements OnInit, OnDestroy {
  private _destroy$ = new Subject<void>();

  user?: User;
  balance: number | null = null;
  // Animation key to retrigger container animations on init
  cardsKey = 0;

  get displayName(): string {
    return this.user?.name || this.user?.email || '—';
  }

  get initials(): string {
    const name = this.displayName?.trim();
    if (!name) {
      return '';
    }
    const parts = name.split(/\s+/).filter(Boolean);
    const first = parts[0]?.[0] ?? '';
    const second = parts.length > 1 ? parts[1]?.[0] ?? '' : '';
    return (first + second).toUpperCase() || first.toUpperCase();
  }

  constructor(
    private userService: UserService,
    private dashboardService: DashboardService,
    // private readonly profileApi: ProfileApiService, // Uncomment to enable real backend usage
  ) {}

  ngOnInit(): void {
    this.userService.user$
      .pipe(takeUntil(this._destroy$))
      .subscribe((u) => (this.user = u));

    // Compute current balance from team members (sum of balances)
    this.dashboardService.getTeamMembers()
      .pipe(takeUntil(this._destroy$))
      .subscribe((members: TeamMember[]) => {
        const sum = (members || []).reduce((acc, m) => acc + (m.balance || 0), 0);
        this.balance = Math.round(sum * 100) / 100;
      });

    // Trigger initial cards animation on first render (ensures DOM is ready)
    setTimeout(() => {
      this.cardsKey++;
    });

    // Optional: Load current profile from ASP.NET backend (plug-and-play)
    // const ac = new AbortController();
    // this.profileApi
    //   .getMyProfile(ac.signal)
    //   .pipe(takeUntil(this._destroy$))
    //   .subscribe({
    //     next: (p: ProfileDto) => {
    //       // Map backend profile to local user model as needed
    //       this.user = { ...(this.user || {}), name: p.name, email: p.email } as User;
    //     },
    //     error: (e) => console.error('Load profile failed', e),
    //   });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }
}
