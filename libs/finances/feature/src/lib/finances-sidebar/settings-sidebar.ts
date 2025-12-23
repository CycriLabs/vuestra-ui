import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { Router, RouterLink } from '@angular/router';
import { Icon } from '@eam-js/components/icon';
import { KbdComponent } from '@eam-js/components/kbd';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'settings-sidebar',
  imports: [
    RouterLink,
    TranslocoDirective,
    MatDialogModule,
    MatIcon,
    MatListModule,
    Icon,
    KbdComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-settings'">
      <div class="flex items-center gap-2">
        <div
          class="flex cursor-pointer items-center gap-2"
          [routerLink]="['/finances']"
        >
          <eamx-icon>chevron_left</eamx-icon>
          <span class="eamx-text-base eamx-text-bold">{{ t('back') }}</span>
        </div>
        <eamx-kbd size="sm">ESC</eamx-kbd>
      </div>

      <section>
        <mat-list>
          <div class="flex items-center gap-2" mat-subheader>
            <span class="eamx-text-xs eamx-text-semibold uppercase">
              {{ t('accounts') }}
            </span>
            <div class="divider h-px w-full"></div>
          </div>

          <mat-list-item>
            <mat-icon matListItemIcon>wallet</mat-icon>
            <a [routerLink]="['settings', 'portfolio']">
              {{ t('portfolio') }}
            </a>
          </mat-list-item>

          <mat-list-item>
            <mat-icon matListItemIcon>apartment</mat-icon>
            <a [routerLink]="['settings', 'institutions']">
              {{ t('institutions') }}
            </a>
          </mat-list-item>

          <div class="flex items-center gap-2" mat-subheader>
            <span class="eamx-text-xs eamx-text-semibold uppercase">
              {{ t('transactions') }}
            </span>
            <div class="divider h-px w-full"></div>
          </div>

          <mat-list-item>
            <mat-icon matListItemIcon>category</mat-icon>
            <a [routerLink]="['settings', 'categories']">
              {{ t('categories') }}
            </a>
          </mat-list-item>
          <mat-list-item>
            <mat-icon matListItemIcon>point_of_sale</mat-icon>
            <a [routerLink]="['settings', 'merchants']">
              {{ t('merchants') }}
            </a>
          </mat-list-item>
          <mat-list-item>
            <mat-icon matListItemIcon>sell</mat-icon>
            <a [routerLink]="['settings', 'tags']">
              {{ t('tags') }}
            </a>
          </mat-list-item>
          <mat-list-item>
            <mat-icon matListItemIcon>rule_settings</mat-icon>
            <a [routerLink]="['settings', 'rules']">
              {{ t('rules') }}
            </a>
          </mat-list-item>
        </mat-list>
      </section>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keyup.esc)': 'handleKeyEvent()',
  },
})
export class SettingsSidebar {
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
