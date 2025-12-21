import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PopoverModule, PopoverService } from '@eam-js/components/popover';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  selector: 'popover-example',
  template: `Custom popover component`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverExample {}

@Component({
  imports: [DemoComponents, PopoverModule],
  template: `
    <demo-container>
      <demo-title>Popover Component</demo-title>
      <demo-description>
        The <code>eamx-popover</code> component provides a way to display
        contextual information or actions in a floating container that appears
        when a user interacts with a target element.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <button [eamxPopoverTriggerFor]="basicPopover">Click Me</button>

        <ng-template #basicPopover>
          This is a basic popover triggered by click
        </ng-template>
      </demo-section>

      <demo-section id="hover-mode" title="Hover Mode">
        <button
          eamxPopoverTriggerMode="hover"
          [eamxPopoverHideDelay]="1000"
          [eamxPopoverShowDelay]="1000"
          [eamxPopoverTriggerFor]="hoverPopover"
        >
          Hover Over Me
        </button>

        <ng-template #hoverPopover>
          This is a basic popover triggered by hover
        </ng-template>
      </demo-section>

      <demo-section id="component-ref" title="Component Ref">
        <button (click)="togglePopover($event)">Click Me</button>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverDocs {
  private readonly popover = inject(PopoverService);

  togglePopover($event: PointerEvent) {
    this.popover.open(PopoverExample, $event.target as HTMLElement);
  }
}
