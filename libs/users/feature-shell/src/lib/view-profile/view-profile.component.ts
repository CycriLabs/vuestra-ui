import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ViewProfileStore } from './view-profile.store';

@Component({
  selector: 'view-profile',
  templateUrl: './view-profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewProfileStore],
})
export class ViewProfileComponent {
  user$ = this.store.user$;

  constructor(private readonly store: ViewProfileStore) {}
}
