import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AccountDto } from '@eam-js/finances/api';

@Component({
  standalone: true,
  imports: [RouterLink, AvatarComponent],
  selector: 'account-card',
  templateUrl: './account-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardComponent {
  account = input.required<AccountDto>();
}
