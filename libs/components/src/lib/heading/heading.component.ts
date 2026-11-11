import { Component, Directive, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'vx-heading-title',
  template: `
    <h1>
      <ng-content />
    </h1>
  `,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vx-heading-title' },
})
export class HeadingTitleComponent {}

/** Small pill next to the title, e.g. the type of the shown record. */
@Directive({
  selector: 'vx-heading-badge, [vx-heading-badge], [vxHeadingBadge]',
  host: { class: 'vx-heading-badge' },
})
export class HeadingBadgeDirective {}

/** One or more tags next to the title, each bringing its own look. */
@Directive({
  selector: 'vx-heading-tags, [vx-heading-tags], [vxHeadingTags]',
  host: { class: 'vx-heading-tags' },
})
export class HeadingTagsDirective {}

/** One line below the title. */
@Directive({
  selector:
    'vx-heading-description, [vx-heading-description], [vxHeadingDescription]',
  host: { class: 'vx-heading-description' },
})
export class HeadingDescriptionDirective {}

@Directive({
  selector: 'vx-heading-actions, [vx-heading-actions], [vxHeadingActions]',
  host: { class: 'vx-heading-actions' },
})
export class HeadingActionsDirective {}

/** Full-width row below title and actions, e.g. for a tab nav bar. */
@Directive({
  selector: 'vx-heading-menubar, [vx-heading-menubar], [vxHeadingMenubar]',
  host: { class: 'vx-heading-menubar' },
})
export class HeadingMenubarDirective {}

@Component({
  selector: 'vx-heading',
  template: `
    <div class="vx-heading-main">
      <div class="vx-heading-title-row">
        <ng-content select="vx-heading-title" />
        <ng-content
          select="vx-heading-badge, [vx-heading-badge], [vxHeadingBadge]"
        />
        <ng-content
          select="vx-heading-tags, [vx-heading-tags], [vxHeadingTags]"
        />
      </div>
      <ng-content
        select="vx-heading-description, [vx-heading-description], [vxHeadingDescription]"
      />
      <ng-content />
    </div>
    <ng-content select="vx-heading-actions" />
    <ng-content select="vx-heading-menubar" />
  `,
  styleUrls: ['./heading.component.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vx-heading' },
})
export class HeadingComponent {}
