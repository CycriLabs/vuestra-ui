import { Component, Directive, input } from '@angular/core';
import { cva, type VariantProps } from '../core';

export const cardVariants = cva(
  'vx-card bg-card text-card-foreground flex flex-col gap-6 rounded-(--card-radius) border py-(--card-padding) shadow-(--card-shadow)',
  {
    variants: {},
    defaultVariants: {},
  }
);
export type CardVariants = VariantProps<typeof cardVariants>;

@Component({
  selector: 'vx-card',
  imports: [],
  template: ` <ng-content /> `,
  host: {
    class:
      'vx-card bg-card text-card-foreground flex flex-col gap-6 rounded-(--card-radius) border py-(--card-padding) shadow-(--card-shadow)',
  },
})
export class Card {}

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
    <div class="grow">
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
