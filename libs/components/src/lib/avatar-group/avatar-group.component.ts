import { NgClass, NgStyle } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'eamx-avatar-group',
  imports: [NgClass, NgStyle],
  templateUrl: 'avatar-group.component.html',
  styleUrls: ['avatar-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupComponent {
  readonly styleClass = input('');
  readonly style = input<{ [klass: string]: unknown } | null | undefined>({});
}
