import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { TeamEditComponent } from './team-edit.component';
import { VerticalNavbarComponent } from 'app/modules/vertical-navbar/vertical-navbar.component';

const routes: Routes = [
  { path: '', component: TeamEditComponent },
];

@NgModule({
  declarations: [TeamEditComponent],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    MatCardModule,
    MatIconModule,
    MatMenuModule,
    MatButtonModule,
    MatDividerModule,
    VerticalNavbarComponent,
  ],
})
export class TeamEditModule {}
