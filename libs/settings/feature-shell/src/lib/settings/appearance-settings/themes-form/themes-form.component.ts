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
  imports: [
    FormsModule,
    MatDividerModule,
    MatIconModule,
    MatSlideToggleModule,
    SelectComponent,
  ],
  selector: 'themes-form',
  templateUrl: './themes-form.component.html',
  styleUrls: ['./themes-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemesFormComponent {
  theme = input<string | undefined>();
  nightTheme = input<string | undefined>();
  autoNightMode = input(false, { transform: booleanAttribute });

  selectTheme = output<string>();
  selectNightTheme = output<string>();
  toggleAutoNightMode = output<boolean>();

  themes = THEMES;
  nightThemes = THEMES.filter(theme => theme.isDark);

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
