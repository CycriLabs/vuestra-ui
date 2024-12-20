import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'account-details',
  templateUrl: './account-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountDetailsComponent {}
