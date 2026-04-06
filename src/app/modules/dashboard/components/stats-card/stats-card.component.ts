import { Component, Input, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-stats-card',
  templateUrl: './stats-card.component.html',
  styleUrls: ['./stats-card.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class StatsCardComponent {
  @Input() icon: string | null = null;
  @Input() label: string | null = null;
  @Input() value: number | string | null = null;
  @Input() trend: string | null = null;
}
