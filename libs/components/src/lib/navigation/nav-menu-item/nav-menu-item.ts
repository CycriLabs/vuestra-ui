import {
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { Icon } from '../../icon';
import { NavigationNode } from '../models';

let nextId = 0;

@Component({
  selector: 'vx-nav-menu-item',
  imports: [RouterLink, TranslocoDirective, Icon, NavMenuItem],
  template: `
    <ng-container *transloco="let t">
      @if (node().type === 'divider') {
        <div
          class="nav-menu-item text-muted-foreground flex! items-center gap-2 pr-2"
        >
          @if (node().icon) {
            <vx-icon>{{ node().icon }}</vx-icon>
          }
          <span class="text-xs font-semibold uppercase">
            {{ t(node().title!) }}
          </span>
          <div class="divider h-px grow"></div>
        </div>
      } @else {
        @if (!node().children) {
          <a
            class="nav-menu-item"
            [attr.aria-current]="ariaCurrent()"
            [class]="itemClasses()"
            [routerLink]="node().url"
            [title]="t(node().tooltip!)"
          >
            {{ t(node().title!) }}
          </a>
        }
        @if (node().children) {
          <div>
            @if (node().url !== null) {
              <a
                class="nav-menu-item heading"
                [attr.aria-current]="ariaCurrent()"
                [class]="itemClasses()"
                [routerLink]="node().url"
                [title]="t(node().tooltip!)"
                (click)="headerClicked()"
              >
                {{ t(node().title!) }}
                <vx-icon class="rotating-icon"> keyboard_arrow_right </vx-icon>
              </a>
            }
            @if (node().url === null) {
              <button
                class="nav-menu-item heading"
                type="button"
                [attr.aria-controls]="childrenId"
                [attr.aria-expanded]="isExpanded()"
                [class]="itemClasses()"
                [title]="t(node().tooltip!)"
                (click)="headerClicked()"
              >
                {{ t(node().title!) }}
                <vx-icon class="rotating-icon">keyboard_arrow_right</vx-icon>
              </button>
            }

            <div
              class="heading-children"
              [class]="childrenContainerClasses()"
              [id]="childrenId"
            >
              @for (node of nodeChildren(); track node.id) {
                <vx-nav-menu-item
                  class="nav-item"
                  [isParentExpanded]="isExpanded()"
                  [level]="level() + 1"
                  [node]="node"
                  [selectedNodes]="selectedNodes()"
                />
              }
            </div>
          </div>
        }
      }
    </ng-container>
  `,
  styleUrls: ['nav-menu-item.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vx-nav-item', '[class.expanded]': 'isLevel1Expanded()' },
})
export class NavMenuItem {
  readonly node = input.required<NavigationNode>();
  readonly level = input(1);
  readonly isParentExpanded = input(true, { transform: booleanAttribute });
  readonly selectedNodes = input<NavigationNode[]>([]);

  protected readonly isSelected = linkedSignal({
    source: this.selectedNodes,
    computation: () => this.selectedNodes().indexOf(this.node()) !== -1,
  });
  /** Only the node of the current page, not its ancestors. */
  protected readonly ariaCurrent = computed(() =>
    this.selectedNodes()[0] === this.node() ? 'page' : null
  );
  protected readonly isExpanded = linkedSignal({
    source: this.selectedNodes,
    computation: () => this.isParentExpanded() && this.isSelected(),
  });
  protected readonly childrenId = `vx-nav-menu-children-${nextId++}`;
  protected readonly nodeChildren = computed(() =>
    (this.node().children || []).filter(n => !n.hidden)
  );

  protected readonly childrenContainerClasses = computed(() => ({
    collapsed: !this.isExpanded(),
    expanded: this.isExpanded(),
    selected: this.isSelected(),
  }));
  protected readonly itemClasses = computed(() => ({
    ['level-' + this.level()]: true,
    ...this.childrenContainerClasses(),
  }));
  protected readonly isLevel1Expanded = computed(
    () => this.level() === 1 && this.isExpanded()
  );

  headerClicked(): void {
    this.isExpanded.set(!this.isExpanded());
  }
}
