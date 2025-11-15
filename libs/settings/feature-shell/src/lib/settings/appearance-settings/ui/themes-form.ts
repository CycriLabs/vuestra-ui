import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import {
  MatSlideToggleChange,
  MatSlideToggleModule,
} from '@angular/material/slide-toggle';
import { SelectComponent } from '@eam-js/components/select';
import { THEMES } from '@eam-js/core/common';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'themes-form',
  imports: [
    FormsModule,
    MatDividerModule,
    MatIconModule,
    MatSlideToggleModule,
    TranslocoDirective,
    SelectComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secAppearance'">
      <h2 class="mat-h2 m-0">
        {{ t('themes') }}
      </h2>

      <mat-divider />

      <div class="d-flex align-items-center p-3 gap-3">
        <mat-icon>color_lens</mat-icon>
        <eamx-select
          bindLabel="displayName"
          bindValue="name"
          class="flex-grow-1"
          [items]="themes"
          [ngModel]="theme()"
          [placeholder]="t('theme')"
          (ngModelChange)="onThemeSelect($event)"
        />
      </div>

      <div class="d-flex align-items-center p-3 gap-3">
        <mat-icon>wb_incandescent</mat-icon>
        <mat-slide-toggle
          [checked]="autoNightMode()"
          (change)="onAutoNightModeToggle($event)"
        >
          {{ t('autoNightMode') }}
        </mat-slide-toggle>
      </div>

      <div class="d-flex align-items-center p-3 gap-3">
        <mat-icon>color_lens</mat-icon>
        <eamx-select
          bindLabel="displayName"
          bindValue="name"
          class="flex-grow-1"
          [items]="nightThemes"
          [ngModel]="nightTheme()"
          [placeholder]="t('nightTheme')"
          (ngModelChange)="onNightThemeSelect($event)"
        />
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemesForm {
  readonly theme = input<string | undefined>();
  readonly nightTheme = input<string | undefined>();
  readonly autoNightMode = input(false, { transform: booleanAttribute });

  readonly selectTheme = output<string>();
  readonly selectNightTheme = output<string>();
  readonly toggleAutoNightMode = output<boolean>();

  protected readonly themes = THEMES;
  protected readonly nightThemes = THEMES.filter(theme => theme.isDark);

  onThemeSelect($event: string) {
    this.selectTheme.emit($event);
  }

  onAutoNightModeToggle($event: MatSlideToggleChange) {
    this.toggleAutoNightMode.emit($event.checked);
  }

  onNightThemeSelect($event: string) {
    this.selectNightTheme.emit($event);
  }
}
