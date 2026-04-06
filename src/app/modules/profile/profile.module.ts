import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { ProfileRoutingModule } from './profile-routing.module';
import { ProfileComponent } from './components/profile/profile.component';
import { VerticalNavbarComponent } from '../vertical-navbar/vertical-navbar.component';
import { MyTransactionsComponent } from './components/my-transactions/my-transactions.component';
import { UtilitiesComponent } from './components/utilities/utilities.component';
import { DashboardModule } from '../dashboard/dashboard.module';

@NgModule({
  declarations: [ProfileComponent, MyTransactionsComponent, UtilitiesComponent],
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    ProfileRoutingModule,
    VerticalNavbarComponent,
    DashboardModule,
    ScrollingModule,
    MatTooltipModule,
  ],
})
export class ProfileModule {}
