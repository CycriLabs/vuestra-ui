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
import { THEMES } from '@eam-js/core';

@Component({
  selector: 'themes-form',
  imports: [
    FormsModule,
    MatDividerModule,
    MatIconModule,
    MatSlideToggleModule,
    SelectComponent,
  ],
  template: `
    <h2 class="mat-h2 mb-0">Themes</h2>

    <mat-divider class="mb-3" />

    <div class="d-flex align-items-center p-3 gap-3">
      <mat-icon>color_lens</mat-icon>
      <eamx-select
        bindLabel="displayName"
        bindValue="name"
        class="flex-grow-1"
        placeholder="Theme"
        [items]="themes"
        [ngModel]="theme()"
        (ngModelChange)="onThemeSelect($event)"
      />
    </div>

    <div class="d-flex align-items-center p-3 gap-3">
      <mat-icon>wb_incandescent</mat-icon>
      <mat-slide-toggle
        [checked]="autoNightMode()"
        (change)="onAutoNightModeToggle($event)"
      >
        Auto night mode (from 21:00 to 7:00)
      </mat-slide-toggle>
    </div>

    <div class="d-flex align-items-center p-3 gap-3">
      <mat-icon>color_lens</mat-icon>
      <eamx-select
        bindLabel="displayName"
        bindValue="name"
        class="flex-grow-1"
        placeholder="Night Theme"
        [items]="nightThemes"
        [ngModel]="nightTheme()"
        (ngModelChange)="onNightThemeSelect($event)"
      />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemesFormComponent {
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
