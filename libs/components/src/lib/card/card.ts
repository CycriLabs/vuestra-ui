import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  input,
} from '@angular/core';
import { cva, type VariantProps } from '../core';

export const cardVariants = cva(
  'bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm',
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm',
  },
})
export class Card {}

@Directive({
  selector: `vx-card-title, [vx-card-title], [vxCardTitle]`,
  host: { class: 'block leading-none font-semibold' },
})
export class CardTitle {}

@Directive({
  selector: `vx-card-subtitle, [vx-card-subtitle], [vxCardSubtitle]`,
  host: { class: 'block text-on-muted text-sm' },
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center px-6 gap-1.5' },
})
export class CardHeader {}

@Directive({
  selector: 'vx-card-content, [vx-card-content], [vxCardContent]',
  host: { class: 'px-6' },
})
export class CardContent {}

@Directive({
  selector: 'vx-card-footer, [vx-card-footer], [vxCardFooter]',
  host: {
    class: 'flex items-center px-6 [.border-t]:pt-6 gap-1.5',
    '[class.justify-start]': 'align() === "start"',
    '[class.justify-center]': 'align() === "center"',
    '[class.justify-end]': 'align() === "end"',
  },
})
export class CardFooter {
  readonly align = input<'start' | 'center' | 'end'>('start');
}
