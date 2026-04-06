import { Component, OnInit, inject } from '@angular/core';
import { TeamStore, TeamMemberWithStatus } from 'app/core/team/team.store';
import { UserService } from 'app/core/user/user.service';
import { FuseConfirmationService } from '@fuse/services/confirmation/confirmation.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-team-edit',
  templateUrl: './team-edit.component.html',
  styleUrls: ['./team-edit.component.scss']
})
export class TeamEditComponent implements OnInit {
  private teamStore = inject(TeamStore);
  private userService = inject(UserService);
  private confirm = inject(FuseConfirmationService);

  meName = 'Me';
  meEmail = 'me@example.com';
  meBalance = 0;
  private lastTeam: TeamMemberWithStatus[] = [];

  team$ = this.teamStore.team$; // all with status
  active$ = this.teamStore.active$;
  disabled$ = this.teamStore.disabledMembers$;

  ngOnInit(): void {
    this.userService.user$.subscribe((u: any) => {
      if (u?.name) this.meName = u.name;
      if (u?.email) this.meEmail = u.email;
      this.updateMeBalance();
    });

    this.teamStore.team$.subscribe((team) => {
      this.lastTeam = team || [];
      this.updateMeBalance();
    });
  }

  private updateMeBalance(): void {
    const found = (this.lastTeam || []).find(m => m.name === this.meName);
    this.meBalance = found?.balance ?? 0;
  }

  async setDisabled(m: TeamMemberWithStatus, value: boolean): Promise<void> {
    if (value) {
      const ref = this.confirm.open({
        title: 'Disable member',
        message: `Are you sure you want to disable ${m.name}?`,
        icon: {
          show: true,
          name: 'heroicons_outline:no-symbol',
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
        return; // User pressed No or closed the dialog
      }
    }

    this.teamStore.setDisabled(m.name, value);
  }

  getInitials(n: string): string {
    const parts = (n || '').trim().split(/\s+/).slice(0, 2);
    return parts.map(p => p.charAt(0).toUpperCase()).join('');
  }
}
