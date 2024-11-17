import {
  Directive,
  Input,
  OnChanges,
  SimpleChanges,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { SkeletonComponent, type SkeletonTypes } from './skeleton.component';

const random = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min)) + min;

@Directive({
  standalone: true,
  selector: '[eamxSkeleton]',
})
export class SkeletonDirective implements OnChanges {
  @Input('eamxSkeleton') loading: boolean | null = false;
  @Input('eamxSkeletonRepeat') repeat = 1;
  @Input('eamxSkeletonType') type: SkeletonTypes = 'rect';
  @Input('eamxSkeletonWidth') width?: string;
  @Input('eamxSkeletonHeight') height?: string;
  @Input('eamxSkeletonClassName') className?: string;

  constructor(
    private readonly tpl: TemplateRef<any>,
    private readonly vcr: ViewContainerRef
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['loading']) {
      this.vcr.clear();

      if (changes['loading'].currentValue) {
        Array.from({ length: this.repeat }).forEach(() => {
          const ref = this.vcr.createComponent(SkeletonComponent);

          Object.assign(ref.instance, {
            type: this.type,
            width: this.width === 'rand' ? `${random(30, 90)}%` : this.width,
            height: this.height,
            className: this.className,
          });
          ref.instance.updateStyle();
          ref.instance.updateClasses();
        });
      } else {
        this.vcr.createEmbeddedView(this.tpl);
      }
    }
  }
}
