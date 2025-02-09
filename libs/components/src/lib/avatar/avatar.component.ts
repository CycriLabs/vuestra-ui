import { NgClass, NgStyle } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

@Component({
  imports: [NgClass, NgStyle],
  selector: 'eamx-avatar',
  templateUrl: 'avatar.component.html',
  styleUrls: ['avatar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-avatar' },
})
export class AvatarComponent {
  label = input<string | undefined>();
  shortLabel = input(false, { transform: booleanAttribute });
  icon = input<string | undefined>();
  image = input<string | undefined>();
  size = input<'s' | 'm' | 'l' | 'xl'>('m');
  shape = input<'square' | 'circle'>('square');
  color = input<string | undefined>();
  style = input<{ [klass: string]: unknown } | null | undefined>();
  styleClass = input<string>('');

  displayLabel = computed(() =>
    this.shortLabel() && this.label()
      ? this.label()?.charAt(0).toLocaleUpperCase()
      : this.label()
  );
  containerClasses = computed(() => ({
    avatar: true,
    'avatar-image': this.image() != null,
    'avatar-circle': this.shape() === 'circle',
    'avatar-s': this.size() === 's',
    'avatar-l': this.size() === 'l',
    'avatar-xl': this.size() === 'xl',
  }));
  styles = computed(() =>
    this.color()
      ? `background-color: color-mix(in srgb, ${this.color()} 5%, white); border-color: color-mix(in srgb, ${this.color()} 30%, white); color: ${this.color()};`
      : ''
  );
}
