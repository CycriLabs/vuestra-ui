import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AccountDto } from '@eam-js/finances/api';

@Component({
  standalone: true,
  imports: [RouterLink, AvatarComponent],
  selector: 'account-card',
  template: `
    <a class="d-flex flex-row" [routerLink]="['./accounts', account().id]">
      <div>
        <eamx-avatar [label]="account().name" shape="circle"></eamx-avatar>
      </div>

      <div class="d-flex flex-column">
        <div class="d-flex justify-content-space-between">
          <h3 class="mat-h3">{{ account().name }}</h3>
          <p class="text-small">{{ account().status }}</p>
        </div>
        <div class="account-card__content">
          <p>{{ account().description }}</p>
        </div>
      </div>
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCardComponent {
  account = input.required<AccountDto>();
}
