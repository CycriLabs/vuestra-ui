import {
  computed,
  DestroyRef,
  Directive,
  inject,
  Injectable,
  signal,
  TemplateRef,
  untracked,
} from '@angular/core';

export type FeatureShellSlot =
  | 'title'
  | 'badge'
  | 'tags'
  | 'description'
  | 'actions'
  | 'menubar'
  | 'sidebar';

/**
 * Templates that fill the slots of the surrounding `vx-feature-shell-container`.
 * Provided by the container, so both content projected into it and routed
 * children of its `<router-outlet>` can register templates.
 *
 * The latest registration of a slot is rendered, e.g. the actions of a page
 * replace those of the shell until the page is left.
 */
@Injectable()
export class FeatureShellSlots {
  private readonly entries = signal<SlotEntry[]>([]);

  readonly title = this.slot('title');
  readonly badge = this.slot('badge');
  readonly tags = this.slot('tags');
  readonly description = this.slot('description');
  readonly actions = this.slot('actions');
  readonly menubar = this.slot('menubar');
  readonly sidebar = this.slot('sidebar');

  /** Registers a template for a slot and returns a function to remove it. */
  register(slot: FeatureShellSlot, template: TemplateRef<unknown>) {
    const entry: SlotEntry = { slot, template };
    // directives register while their view is created, i.e. during change
    // detection, which must not track the write
    untracked(() => this.entries.update(entries => [...entries, entry]));
    return () =>
      untracked(() =>
        this.entries.update(entries => entries.filter(e => e !== entry))
      );
  }

  private slot(slot: FeatureShellSlot) {
    return computed(
      () =>
        this.entries()
          .filter(entry => entry.slot === slot)
          .at(-1)?.template
    );
  }
}

interface SlotEntry {
  slot: FeatureShellSlot;
  template: TemplateRef<unknown>;
}

/**
 * Registers the template of the calling structural directive for a slot of
 * the surrounding feature shell, as long as the directive lives. Outside of
 * a feature shell, e.g. in component tests, the template is not rendered.
 */
function registerSlot(slot: FeatureShellSlot) {
  const slots = inject(FeatureShellSlots, { optional: true });
  const template = inject(TemplateRef);
  if (!slots) {
    return;
  }

  inject(DestroyRef).onDestroy(slots.register(slot, template));
}

/**
 * Renders its template as title of the feature shell, inside the `<h1>`.
 * Without it, the shell shows the route title.
 *
 * @example
 * <span *vxShellTitle>{{ project.title }}</span>
 */
@Directive({ selector: '[vxShellTitle]' })
export class FeatureShellTitle {
  constructor() {
    registerSlot('title');
  }
}

/**
 * Renders its template as small pill next to the title, e.g. a type.
 *
 * @example
 * <span *vxShellBadge>{{ account.type }}</span>
 */
@Directive({ selector: '[vxShellBadge]' })
export class FeatureShellBadge {
  constructor() {
    registerSlot('badge');
  }
}

/**
 * Renders its template next to the title without a pill of its own, for one
 * or more `vx-tag`s, e.g. type and status of the shown record.
 *
 * @example
 * <ng-container *vxShellTags>
 *   <vx-tag variant="primary">Software</vx-tag>
 *   <vx-tag outline>Scrum</vx-tag>
 * </ng-container>
 */
@Directive({ selector: '[vxShellTags]' })
export class FeatureShellTags {
  constructor() {
    registerSlot('tags');
  }
}

/**
 * Renders its template as one line below the title. Use data of the page,
 * not invented copy.
 *
 * @example
 * <span *vxShellDescription>{{ account.institution }}</span>
 */
@Directive({ selector: '[vxShellDescription]' })
export class FeatureShellDescription {
  constructor() {
    registerSlot('description');
  }
}

/**
 * Renders its template in the actions area of the feature shell heading.
 *
 * @example
 * <ng-container *vxShellActions>
 *   <button vx-button (click)="create()">Create</button>
 * </ng-container>
 */
@Directive({ selector: '[vxShellActions]' })
export class FeatureShellActions {
  constructor() {
    registerSlot('actions');
  }
}

/**
 * Renders its template as full-width row below the feature shell heading,
 * e.g. a `vx-tab-nav-bar` with `variant="underline"`.
 */
@Directive({ selector: '[vxShellMenubar]' })
export class FeatureShellMenubar {
  constructor() {
    registerSlot('menubar');
  }
}

/**
 * Renders its template in the sidebar of the feature shell. The shell only
 * shows a sidebar while one is registered.
 */
@Directive({ selector: '[vxShellSidebar]' })
export class FeatureShellSidebar {
  constructor() {
    registerSlot('sidebar');
  }
}

export const FeatureShellSlotImports = [
  FeatureShellTitle,
  FeatureShellBadge,
  FeatureShellTags,
  FeatureShellDescription,
  FeatureShellActions,
  FeatureShellMenubar,
  FeatureShellSidebar,
];
