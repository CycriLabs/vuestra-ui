import {
  booleanAttribute,
  Component,
  computed,
  Directive,
  input,
} from '@angular/core';
import { cva, type VariantProps } from '../core';

export const cardVariants = cva(
  'vx-card bg-card text-card-foreground flex flex-col rounded-(--card-radius) border shadow-(--card-shadow)',
  {
    variants: {
      flush: {
        false: 'gap-6 py-(--card-padding)',
        true: 'overflow-hidden',
      },
    },
    defaultVariants: { flush: false },
  }
);
export type CardVariants = VariantProps<typeof cardVariants>;

/**
 * A card. With `flush`, the content goes up to the border without padding or
 * gaps, e.g. for a table that fills the card.
 */
@Component({
  selector: 'vx-card',
  imports: [],
  template: ` <ng-content /> `,
  host: { '[class]': 'computedClass()' },
})
export class Card {
  readonly flush = input(false, { transform: booleanAttribute });

  protected readonly computedClass = computed(() =>
    cardVariants({ flush: this.flush() })
  );
}

@Directive({
  selector: `vx-card-title, [vx-card-title], [vxCardTitle]`,
  host: { class: 'block text-base leading-6 font-bold' },
})
export class CardTitle {}

@Directive({
  selector: `vx-card-subtitle, [vx-card-subtitle], [vxCardSubtitle]`,
  host: { class: 'block text-muted-foreground text-sm leading-5' },
})
export class CardSubtitle {}

@Component({
  selector: `vx-card-header`,
  template: `
    <!-- min-w-0, so a truncated title or subtitle can shrink -->
    <div class="min-w-0 grow">
      <ng-content
        select="vx-card-title, vx-card-subtitle,
      [vx-card-title], [vx-card-subtitle],
      [vxCardTitle], [vxCardSubtitle]"
      />
    </div>
    <ng-content />
  `,
  host: { class: 'flex items-center px-(--card-padding) gap-2' },
})
export class CardHeader {}

@Directive({
  selector: 'vx-card-content, [vx-card-content], [vxCardContent]',
  host: { class: 'px-(--card-padding)' },
})
export class CardContent {}

@Directive({
  selector: 'vx-card-footer, [vx-card-footer], [vxCardFooter]',
  host: {
    class:
      'flex items-center px-(--card-padding) [.border-t]:pt-(--card-padding) gap-1.5',
    '[class.justify-start]': 'align() === "start"',
    '[class.justify-center]': 'align() === "center"',
    '[class.justify-end]': 'align() === "end"',
  },
})
export class CardFooter {
  readonly align = input<'start' | 'center' | 'end'>('start');
}
