import { NgClass, NgStyle } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  imports: [NgClass, NgStyle],
  selector: 'eamx-avatar-group',
  templateUrl: 'avatar-group.component.html',
  styleUrls: ['avatar-group.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupComponent {
  styleClass = input('');
  style = input<{ [klass: string]: unknown } | null | undefined>({});
}
