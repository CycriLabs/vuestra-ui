import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CoreFacade } from '@eam-js/core/common';
import { AccountsSidebar } from './accounts-sidebar';
import { SettingsSidebar } from './settings-sidebar';

@Component({
  selector: 'finances-sidebar',
  imports: [AccountsSidebar, SettingsSidebar],
  template: `
    @switch (sidebar()) {
      @case ('settings') {
        <settings-sidebar />
      }
      @default {
        <accounts-sidebar />
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesSidebar {
  private readonly coreFacade = inject(CoreFacade);
  private readonly url = toSignal(this.coreFacade.selectUrl());

  protected readonly sidebar = computed(() => {
    if (this.url()?.startsWith('/finances/settings')) {
      return 'settings';
    } else {
      return 'default';
    }
  });
}
