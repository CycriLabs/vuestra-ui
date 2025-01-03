import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { Router, RouterLink } from '@angular/router';
import { KbdComponent } from '@eam-js/components/kbd';

@Component({
  imports: [RouterLink, MatIcon, MatListModule, KbdComponent],
  selector: 'settings-sidebar',
  templateUrl: 'settings-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keyup.esc)': 'handleKeyEvent()',
  },
})
export class SettingsSidebarComponent {
  #router = inject(Router);

  handleKeyEvent() {
    this.#router.navigate(['finances']);
  }
}
