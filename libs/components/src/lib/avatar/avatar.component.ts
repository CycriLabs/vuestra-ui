import { NgClass, NgStyle } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  standalone: true,
  imports: [NgClass, NgStyle],
  selector: 'eamx-avatar',
  templateUrl: 'avatar.component.html',
  styleUrls: ['avatar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-avatar' },
})
export class AvatarComponent {
  @Input() label?: string;
  @Input() icon?: string;
  @Input() image?: string;
  @Input() size: 's' | 'm' | 'l' | 'xl' = 'm';
  @Input() shape: 'square' | 'circle' = 'square';
  @Input() style: any;
  @Input() styleClass = '';

  get containerClasses() {
    return {
      avatar: true,
      'avatar-image': this.image != null,
      'avatar-circle': this.shape === 'circle',
      'avatar-s': this.size === 's',
      'avatar-l': this.size === 'l',
      'avatar-xl': this.size === 'xl',
    };
  }
}
