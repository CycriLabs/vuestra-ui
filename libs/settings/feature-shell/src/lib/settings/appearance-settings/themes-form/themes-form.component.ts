import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import {
  MatSlideToggleChange,
  MatSlideToggleModule,
} from '@angular/material/slide-toggle';
import { SelectComponent } from '@eam-js/components/select';
import { THEMES } from '@eam-js/core';
import { Observable } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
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
  @Input() set theme(value: string) {
    this.themeControl.patchValue(value);
  }
  @Input() autoNightMode = false;
  @Input() set nightTheme(value: string) {
    this.nightThemeControl.patchValue(value);
  }

  @Output() selectTheme: Observable<string>;
  @Output() selectNightTheme: Observable<string>;
  @Output() toggleAutoNightMode = new EventEmitter<boolean>();

  themes = THEMES;
  nightThemes = THEMES.filter(theme => theme.isDark);
  themeControl = new UntypedFormControl('');
  nightThemeControl = new UntypedFormControl('');

  constructor() {
    this.selectTheme = this.themeControl.valueChanges;
    this.selectNightTheme = this.nightThemeControl.valueChanges;
  }

  onAutoNightModeToggle($event: MatSlideToggleChange) {
    this.toggleAutoNightMode.emit($event.checked);
  }
}
