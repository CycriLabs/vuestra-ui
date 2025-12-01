import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationBox } from '@eam-js/components/notification';
import { ViewPersonStore } from './view-person-store';

@Component({
  selector: 'view-person',
  imports: [NotificationBox],
  template: `
    @if (personQuery.isError()) {
      <eamx-notification-box class="p-3" type="error">
        {{ personQuery.error().message }}
      </eamx-notification-box>
    } @else if (personQuery.isSuccess()) {
      {{ personQuery.data().firstName }} {{ personQuery.data().lastName }}
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewPersonStore],
})
export class ViewPerson {
  private readonly store = inject(ViewPersonStore);

  protected readonly personQuery = this.store.personQuery;
}
