import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { PayPaidRoutingModule } from './pay-paid-routing.module';
import { AddTransactionComponent } from './pages/add-transaction/add-transaction.component';
import { EditTransactionComponent } from './pages/edit-transaction/edit-transaction.component';
import { OverlayModule } from '@angular/cdk/overlay';
import { DashboardModule } from '../dashboard/dashboard.module';

@NgModule({
  declarations: [AddTransactionComponent, EditTransactionComponent],
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatTooltipModule,
    PayPaidRoutingModule,
    OverlayModule,
    DashboardModule,
  ],
})
export class PayPaidModule {}
