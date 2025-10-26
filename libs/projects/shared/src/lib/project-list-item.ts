import { Highlightable } from '@angular/cdk/a11y';
import { Directive, ElementRef, inject, input, signal } from '@angular/core';
import { ProjectDto } from '@eam-js/projects/api';

@Directive({
  selector: '[projectListItem]',
  host: {
    '[class.active]': 'isActive()',
  },
})
export class ProjectListItem implements Highlightable {
  readonly item = input<ProjectDto>(undefined, { alias: 'projectListItem' });

  private readonly elementRef = inject(ElementRef<HTMLLIElement>);

  protected readonly isActive = signal(false);

  setActiveStyles(): void {
    this.isActive.set(true);
  }

  setInactiveStyles(): void {
    this.isActive.set(false);
  }

  getLabel(): string {
    const item = this.item();
    if (!item?.title) {
      return '';
    }
    return item.title;
  }

  scrollIntoView(): void {
    this.elementRef?.nativeElement.scrollIntoView({ block: 'nearest' });
  }
}
