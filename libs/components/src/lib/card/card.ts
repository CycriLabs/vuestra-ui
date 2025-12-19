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
  selector: 'eamx-card',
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
  selector: `eamx-card-title, [eamx-card-title], [eamxCardTitle]`,
  host: { class: 'block leading-none font-semibold' },
})
export class CardTitle {}

@Directive({
  selector: `eamx-card-subtitle, [eamx-card-subtitle], [eamxCardSubtitle]`,
  host: { class: 'block text-on-muted text-sm' },
})
export class CardSubtitle {}

@Component({
  selector: `eamx-card-header`,
  template: `
    <div class="eamx-card-header-text">
      <ng-content
        select="eamx-card-title, eamx-card-subtitle,
      [eamx-card-title], [eamx-card-subtitle],
      [eamxCardTitle], [eamxCardSubtitle]"
      />
    </div>
    <ng-content />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex px-6 gap-1.5' },
})
export class CardHeader {}

@Directive({
  selector: 'eamx-card-content, [eamx-card-content], [eamxCardContent]',
  host: { class: 'px-6' },
})
export class CardContent {}

@Directive({
  selector: 'eamx-card-footer, [eamx-card-footer], [eamxCardFooter]',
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
