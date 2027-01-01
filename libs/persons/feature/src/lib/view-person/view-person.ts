import { Component, inject } from '@angular/core';
import { NotificationBox } from '@vuestra/components/notification';
import { ViewPersonStore } from './view-person-store';

@Component({
  selector: 'view-person',
  imports: [NotificationBox],
  template: `
    @if (personQuery.isError()) {
      <vx-notification-box class="p-3" type="error">
        {{ personQuery.error().message }}
      </vx-notification-box>
    } @else if (personQuery.isSuccess()) {
      {{ personQuery.data().firstName }} {{ personQuery.data().lastName }}
      @if (personQuery.data().email; as email) {
        <span class="text-muted-foreground text-sm">{{ email }}</span>
      }
    }
  `,
  providers: [ViewPersonStore],
})
export class ViewPerson {
  private readonly store = inject(ViewPersonStore);

  protected readonly personQuery = this.store.personQuery;
}
