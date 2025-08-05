import { Injectable } from '@angular/core';
import { format, parse } from '@eam-js/core/time';
import { linkedQueryParam } from '@eam-js/utilities/inject';

@Injectable()
export class BudgetStore {
  readonly budgetDate = linkedQueryParam<Date>('budgetDate', {
    parse: value => (value ? parse(value, 'MM-yyyy', new Date()) : new Date()),
    stringify: (value: Date) => format(value, 'MM-yyyy'),
  });

  updateDate(date: Date) {
    this.budgetDate.set(date);
  }
}
