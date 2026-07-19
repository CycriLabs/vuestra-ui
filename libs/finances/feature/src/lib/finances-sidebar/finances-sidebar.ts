import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { LocationService } from '@eam-js/components/navigation';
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
  private readonly locationService = inject(LocationService);

  protected readonly sidebar = computed(() => {
    if (this.locationService.currentPath().startsWith('finances/settings')) {
      return 'settings';
    } else {
      return 'default';
    }
  });
}
