import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { OverlayModule } from '@angular/cdk/overlay';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { StatsCardComponent } from './components/stats-card/stats-card.component';
import { HoverCardComponent } from './components/hover-card/hover-card.component';
import { AllMembersComponent } from './components/all-members/all-members.component';
import { VerticalNavbarComponent } from '../vertical-navbar/vertical-navbar.component';
import { HoverListComponent } from './components/hover-list/hover-list.component';

@NgModule({
  declarations: [DashboardComponent, StatsCardComponent, HoverCardComponent, AllMembersComponent, HoverListComponent],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatTooltipModule,
    MatMenuModule,
    ScrollingModule,
    OverlayModule,
    DashboardRoutingModule,
    VerticalNavbarComponent,
  ],
  exports: [
    HoverCardComponent,
    AllMembersComponent,
    HoverListComponent,
  ],
})
export class DashboardModule {}
