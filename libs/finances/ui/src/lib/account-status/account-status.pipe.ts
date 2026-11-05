import { Pipe, PipeTransform } from '@angular/core';
import { AccountStatus, AccountStatusNames } from '@vuestra/finances/api';

@Pipe({ name: 'accountStatus' })
export class AccountStatusPipe implements PipeTransform {
  transform(value: AccountStatus): string {
    return AccountStatusNames[value];
  }
}
