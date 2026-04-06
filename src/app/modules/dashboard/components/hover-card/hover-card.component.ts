import { Component, Input, HostBinding, inject } from '@angular/core';
import { Overlay, ConnectedPosition, ScrollStrategy } from '@angular/cdk/overlay';

export type HoverCardMember = {
  name: string;
  email?: string;
  avatarUrl?: string;
  balance?: number;
};

@Component({
  selector: 'app-hover-card',
  templateUrl: './hover-card.component.html',
  styleUrls: ['./hover-card.component.scss'],
})
export class HoverCardComponent {
  @Input() member?: HoverCardMember | null;

  // Host remains inline so it can wrap any trigger content
  @HostBinding('class') hostClass = 'inline-block align-middle';

  // Open state is controlled by hover/focus
  open = false;

  private overlay = inject(Overlay);
  // Reposition the overlay when scrolling occurs
  scrollStrategy: ScrollStrategy = this.overlay.scrollStrategies.reposition();

  // Preferred positions and fallbacks (will try in order)
  positions: ConnectedPosition[] = [
    // Below, left aligned
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 0 },
    // Below, right aligned
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 0 },
    // Above, left aligned
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: 0 },
    // Above, right aligned
    { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: 0 },
    // Right side
    { originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: 8 },
    // Left side
    { originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -8 },
  ];

  get initials(): string {
    const name = this.member?.name ?? '';
    const parts = name.trim().split(/\s+/).slice(0, 2);
    return parts.map((p) => p.charAt(0).toUpperCase()).join('');
  }

  // Event handlers for accessibility and mouse interaction
  onEnter() { this.open = true; }
  onLeave() { this.open = false; }
}
