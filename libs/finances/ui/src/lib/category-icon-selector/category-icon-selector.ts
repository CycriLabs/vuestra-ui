import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { Icon } from '@eam-js/components/icon';

const ICONS = [
  'attach_money',
  'ambulance',
  'nutrition',
  'license',
  'child_care',
  'battery_very_low',
  'lightbulb',
  'single_bed',
  'sports_bar',
  'bluetooth',
  'book',
  'trip',
  'domain',
  'credit_card',
  'photo_camera',
  'fork_spoon',
  'stockpot',
  'cookie',
  'casino',
  'theater_comedy',
  'sound_detection_dog_barking',
  'tools_power_drill',
  'piano',
  'exercise',
  'sports_esports',
  'school',
  'house',
  'volunteer_activism',
  'icecream',
  'phone',
  'savings',
  'pill',
  'local_pizza',
  'printer',
  'extension',
  'military_tech',
  'shopping_cart',
  'health_and_safety',
  'confirmation_number',
  'forest',
  'travel',
];

@Component({
  imports: [Icon],
  selector: 'category-icon-selector',
  template: `
    <div class="d-flex flex-wrap gap-1">
      @for (icon of icons; track icon) {
        <eamx-icon class="cursor-pointer" (click)="iconSelected.emit(icon)">
          {{ icon }}
        </eamx-icon>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryIconSelector {
  readonly iconSelected = output<string>();

  protected readonly icons = ICONS;
}
