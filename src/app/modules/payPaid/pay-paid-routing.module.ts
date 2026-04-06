import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddTransactionComponent } from './pages/add-transaction/add-transaction.component';
import { EditTransactionComponent } from './pages/edit-transaction/edit-transaction.component';

const routes: Routes = [
  {
    path: '',
    component: AddTransactionComponent,
  },
  {
    path: 'edit/:id',
    component: EditTransactionComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class PayPaidRoutingModule {}
