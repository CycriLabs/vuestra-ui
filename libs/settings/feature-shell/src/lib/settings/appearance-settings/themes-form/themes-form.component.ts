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
  templateUrl: './themes-form.component.html',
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
