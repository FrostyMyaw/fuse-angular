import { Component, Input } from '@angular/core';

export type MemberRef = {
  name: string;
  email?: string;
  avatarUrl?: string;
  balance?: number;
};

@Component({
  selector: 'app-all-members',
  templateUrl: './all-members.component.html',
  styleUrls: ['./all-members.component.scss'],
})
export class AllMembersComponent {
  // Names of people who attended the lunch (usually payer + attendees)
  @Input() names: string[] = [];

  // Optional resolver to fetch the full member object for hover interactions by name.
  // Passed from the parent to avoid coupling to any store/service here.
  @Input() resolveMember: (name: string) => MemberRef | null = () => null;

  // Computed member objects used by hover-list
  get members(): MemberRef[] {
    return this.names
      .map((n) => this.resolveMember?.(n) || { name: n })
      .filter((m): m is MemberRef => !!m);
  }

  getInitials(name: string): string {
    const parts = (name || '').trim().split(/\s+/);
    return parts.slice(0, 2).map(p => p.charAt(0).toUpperCase()).join('') || (name?.charAt(0)?.toUpperCase() || '');
  }

  trackByName(index: number, name: string): string {
    return name;
  }
}
