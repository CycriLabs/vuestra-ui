import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatCard, MatCardContent } from '@angular/material/card';
import { AvatarComponent } from '@eam-js/components/avatar';
import { AccountBalancesApiService } from '@eam-js/finances/data-access';
import { AccountsStore } from '../accounts.store';
import { ChartComponent, ChartConfig, ChartData } from './chart.component';

@Component({
  imports: [MatCard, MatCardContent, AvatarComponent, ChartComponent],
  selector: 'account-details',
  templateUrl: './account-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountDetailsComponent {
  #accountsStore = inject(AccountsStore);
  #service = inject(AccountBalancesApiService);

  data = rxResource({
    request: () => ({ id: this.entity()?.id }),
    loader: ({ request }) => this.#service.read(request.id!, {}),
  });

  entity = this.#accountsStore.selectedAccount;

  chartConfig = signal<ChartConfig>({
    type: 'line',
  });

  chartData = computed<ChartData[]>(() => [
    {
      data: (this.data.value()?.data || []).map(d => ({
        x: new Date(d.created).getTime(),
        y: d.balance,
        id: d.id,
      })),
    },
  ]);
}
