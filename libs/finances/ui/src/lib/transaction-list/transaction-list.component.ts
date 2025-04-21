import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { AvatarComponent } from '@eam-js/components/avatar';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { LabelComponent } from '@eam-js/components/label';
import { TransactionDto } from '@eam-js/finances/api';
import { CategoryComponent } from '../category/category.component';
import { TransactionAmountComponent } from '../transaction-amount/transaction-amount.component';
import { TransactionStatusPipe } from '../transaction-status/transaction-status.pipe';

@Component({
  imports: [
    MatPaginatorModule,
    AvatarComponent,
    DateTimeDisplayComponent,
    LabelComponent,
    TransactionAmountComponent,
    CategoryComponent,
    TransactionStatusPipe,
  ],
  selector: 'transaction-list',
  templateUrl: './transaction-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionListComponent {
  transactions = input.required<TransactionDto[]>();
  total = input.required<number>();
  pageSize = input.required<number>();
  pageIndex = input.required<number>();

  selectTransaction = output<TransactionDto>();
  page = output<PageEvent>();

  onSelectTransaction(transaction: TransactionDto) {
    this.selectTransaction.emit(transaction);
  }

  onPage($event: PageEvent) {
    this.page.emit($event);
  }
}
