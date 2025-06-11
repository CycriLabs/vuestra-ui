import {
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { SkeletonComponent, type SkeletonTypes } from './skeleton.component';

const random = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min)) + min;

@Directive({ selector: '[eamxSkeleton]' })
export class SkeletonDirective {
  loading = input<boolean | null>(false, { alias: 'eamxSkeleton' });
  repeat = input(1, { alias: 'eamxSkeletonRepeat' });
  type = input<SkeletonTypes>('rect', { alias: 'eamxSkeletonType' });
  width = input<string | undefined>(undefined, { alias: 'eamxSkeletonWidth' });
  height = input<string | undefined>(undefined, {
    alias: 'eamxSkeletonHeight',
  });
  className = input<string | undefined>(undefined, {
    alias: 'eamxSkeletonClassName',
  });

  tpl = inject(TemplateRef);
  vcr = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      this.vcr.clear();

      if (this.loading() === true) {
        Array.from({ length: this.repeat() }).forEach(() => {
          const ref = this.vcr.createComponent(SkeletonComponent);
          ref.setInput('type', this.type());
          ref.setInput(
            'width',
            this.width() === 'rand' ? `${random(30, 90)}%` : this.width()
          );
          ref.setInput('height', this.height());
          ref.setInput('className', this.className());
        });
      } else {
        this.vcr.createEmbeddedView(this.tpl);
      }
    });
  }
}
