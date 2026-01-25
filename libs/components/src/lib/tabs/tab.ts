import { TabContent } from '@angular/aria/tabs';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChild,
  inject,
  input,
  OnInit,
  TemplateRef,
  viewChild,
  ViewContainerRef,
} from '@angular/core';

@Component({
  selector: 'eamx-tab',
  template: `
    <!-- Create a template for the content of the <eamx-tab> so that we can 
        grab a reference to this TemplateRef and use it in a Portal to render
        the tab content in the appropriate place in the tab-group. -->
    <ng-template>
      <ng-content />
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UITab implements OnInit {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly viewContainerRef = inject(ViewContainerRef);

  /**
   * Template provided in the tab content that will be used if present, used to enable lazy-loading
   */
  private readonly explicitContent = contentChild(TabContent, {
    read: TemplateRef,
  });

  /** Template inside the UITab view that contains an `<ng-content>`. */
  private readonly implicitContent = viewChild.required(TemplateRef);

  /** Portal that will be the hosted content of the tab */
  private contentPortal: TemplatePortal | null = null;

  /** @docs-private */
  get content(): TemplatePortal | null {
    return this.contentPortal;
  }

  ngOnInit(): void {
    this.contentPortal = new TemplatePortal(
      this.explicitContent() || this.implicitContent(),
      this.viewContainerRef
    );
  }
}
