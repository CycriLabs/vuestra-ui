import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CoreFacade } from '@eam-js/core';
import { AccountsSidebarComponent } from './accounts-sidebar/accounts-sidebar.component';
import { SettingsSidebarComponent } from './settings-sidebar/settings-sidebar.component';

@Component({
  imports: [AccountsSidebarComponent, SettingsSidebarComponent],
  selector: 'finances-sidebar',
  templateUrl: 'finances-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesSidebarComponent {
  #coreFacade = inject(CoreFacade);

  url = toSignal(this.#coreFacade.selectUrl());
  sidebar = computed(() => {
    if (this.url()?.startsWith('/finances/settings')) {
      return 'settings';
    } else {
      return 'default';
    }
  });
}
