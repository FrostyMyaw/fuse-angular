import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { DashboardService } from 'app/modules/dashboard/data-access/dashboard.service';
import { TeamMember } from 'app/modules/dashboard/models/dashboard.models';

export interface TeamMemberWithStatus extends TeamMember {
  disabled?: boolean; // true = cannot be selected for new lunches
}

const STORAGE_KEY = 'team.disabled.map.v1';

type DisabledMap = Record<string, boolean>; // key by unique name (mock friendly)

@Injectable({ providedIn: 'root' })
export class TeamStore {
  private dashboard = inject(DashboardService);
  private disabled$ = new BehaviorSubject<DisabledMap>(this.load());

  // Base team from dashboard mock service
  private base$ = this.dashboard.getTeamMembers();

  // Merge base with disabled map
  readonly team$ = combineLatest([this.base$, this.disabled$]).pipe(
    map(([list, mapDisabled]) =>
      (list || []).map(m => ({ ...m, disabled: !!mapDisabled[m.name] }))
    )
  );

  readonly active$ = this.team$.pipe(map(t => t.filter(m => !m.disabled)));
  readonly disabledMembers$ = this.team$.pipe(map(t => t.filter(m => m.disabled)));

  setDisabled(name: string, value: boolean): void {
    const mapDisabled = { ...this.disabled$.value, [name]: value };
    if (!value) delete (mapDisabled as any)[name]; // keep storage small
    this.disabled$.next(mapDisabled);
    this.save(mapDisabled);
  }

  private load(): DisabledMap {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as DisabledMap;
    } catch {
      return {} as DisabledMap;
    }
  }

  private save(v: DisabledMap): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
  }
}
