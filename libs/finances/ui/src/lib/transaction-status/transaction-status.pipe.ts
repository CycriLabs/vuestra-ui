import { Pipe, PipeTransform } from '@angular/core';
import {
  TransactionStatus,
  TransactionStatusNames,
} from '@vuestra/finances/api';

@Pipe({ name: 'transactionStatus' })
export class TransactionStatusPipe implements PipeTransform {
  transform(value: TransactionStatus, color = false): string {
    if (color) {
      // TODO: do not use hard-coded colors here
      return value == 'FINAL' ? '#09aa0f' : '#f0ad4e';
    }
    return TransactionStatusNames[value];
  }
}
