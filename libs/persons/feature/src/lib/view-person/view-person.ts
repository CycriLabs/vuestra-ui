import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationComponent } from '@eam-js/components/notification';
import { ViewPersonStore } from './view-person-store';

@Component({
  selector: 'view-person',
  imports: [NotificationComponent],
  template: `
    @if (personQuery.isError()) {
      <eamx-notification class="p-3" type="error">
        {{ personQuery.error().message }}
      </eamx-notification>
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
