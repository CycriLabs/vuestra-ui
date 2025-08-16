import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { Router, RouterLink } from '@angular/router';
import { KbdComponent } from '@eam-js/components/kbd';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  imports: [
    RouterLink,
    TranslocoDirective,
    MatDialogModule,
    MatIcon,
    MatListModule,
    KbdComponent,
  ],
  selector: 'settings-sidebar',
  templateUrl: 'settings-sidebar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keyup.esc)': 'handleKeyEvent()',
  },
})
export class SettingsSidebarComponent {
  private readonly router = inject(Router);
  private readonly dialogService = inject(MatDialog);

  handleKeyEvent() {
    // the settings view heavily works with dialogs; if a dialog is open,
    // we do not want to leave via ESC key
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }
    this.router.navigate(['finances']);
  }
}
