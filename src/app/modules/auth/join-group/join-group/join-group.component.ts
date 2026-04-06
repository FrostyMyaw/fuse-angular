import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { fuseAnimations } from '@fuse/animations';
import { trigger, transition, style, animate, query, stagger, animateChild } from '@angular/animations';

@Component({
  selector: 'app-join-group',
  standalone: true,
  imports: [MatButtonModule],
  templateUrl: './join-group.component.html',
  styleUrls: ['./join-group.component.scss'],
  encapsulation: ViewEncapsulation.None,
  animations: [
    ...fuseAnimations,
    // Stagger the appearance of child cards (keeps behavior consistent)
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
export class JoinGroupComponent implements OnInit {
  // Animation key to retrigger container animations on init
  cardsKey = 0;

  constructor(private _router: Router) {}

  ngOnInit(): void {
    // Trigger initial cards animation on first render (ensures DOM is ready)
    setTimeout(() => {
      this.cardsKey++;
    });
  }

  // Primary action: Go to dashboard after successful join/login
  joinInGroup(): void {
    this._router.navigateByUrl('/dashboard');
  }

  // Optional: also go to dashboard for the secondary button
  goToSignOut(): void {
    this._router.navigateByUrl('/sign-out');
  }
}

