import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { Divider } from '@eam-js/components/divider';
import { Label } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Switch } from '@eam-js/components/switch';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'layout-form',
  imports: [TranslocoDirective, Divider, Label, Icon, Switch],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secAppearance'">
      <h2 class="eamx-h5">
        {{ t('layout') }}
      </h2>

      <eamx-divider />

      <div class="flex items-center gap-3 p-3">
        <eamx-icon>format_textdirection_r_to_l</eamx-icon>

        <label class="flex items-center" eamxLabel for="rtl-switch">
          <eamx-switch
            class="mr-2"
            id="rtl-switch"
            [checked]="rtl()"
            (checkedChange)="onRtlToggle($event)"
          />
          {{ t('rightToLeft') }}
        </label>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutForm {
  readonly rtl = input.required<boolean>();

  readonly toggleRtl = output<boolean>();

  onRtlToggle($event: boolean) {
    this.toggleRtl.emit($event);
  }
}
