import { Component, HostBinding, Input, inject } from '@angular/core';
import { Overlay, ConnectedPosition, ScrollStrategy } from '@angular/cdk/overlay';
import type { HoverCardMember } from '../hover-card/hover-card.component';

@Component({
  selector: 'app-hover-list',
  templateUrl: './hover-list.component.html',
  styleUrls: ['./hover-list.component.scss'],
})
export class HoverListComponent {
  @Input() members: HoverCardMember[] = [];

  // Optional: override visible row counts via inputs if needed later
  @Input() maxVisibleSmMd = 2; // small + medium screens
  @Input() maxVisibleLg = 3;   // large screens and up

  @HostBinding('class') hostClass = 'inline-block align-middle';

  open = false;

  private overlay = inject(Overlay);
  scrollStrategy: ScrollStrategy = this.overlay.scrollStrategies.reposition();

  positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 0 },
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 0 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: 0 },
    { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: 0 },
  ];

  private closeTimer: any;

  onEnter() {
    if (this.closeTimer) {
      clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.open = true;
  }
  onLeave() {
    this.closeTimer = setTimeout(() => {
      this.open = false;
    }, 120);
  }

  getInitials(name?: string): string {
    const n = (name ?? '').trim();
    if (!n) return '';
    return n.split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase() ?? '').join('');
  }
}
