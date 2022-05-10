import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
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
  @Input() size: 'nm' | 'lg' | 'xl' = 'nm';
  @Input() shape: 'square' | 'circle' = 'square';
  @Input() style: any;
  @Input() styleClass = '';

  get containerClasses() {
    return {
      avatar: true,
      'avatar-image': this.image != null,
      'avatar-circle': this.shape === 'circle',
      'avatar-lg': this.size === 'lg',
      'avatar-xl': this.size === 'xl',
    };
  }
}
