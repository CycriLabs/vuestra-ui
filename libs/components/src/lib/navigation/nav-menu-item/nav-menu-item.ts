import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { Icon } from '../../icon';
import { NavigationNode } from '../models';

@Component({
  selector: 'eamx-nav-menu-item',
  imports: [RouterLink, TranslocoDirective, Icon, NavMenuItem],
  template: `
    <ng-container *transloco="let t">
      @if (node().type === 'divider') {
        <div
          class="nav-menu-item mat-text-primary flex! items-center gap-2 pr-2"
        >
          @if (node().icon) {
            <eamx-icon>{{ node().icon }}</eamx-icon>
          }
          <span class="text-small-strong uppercase">
            {{ t(node().title!) }}
          </span>
          <div class="divider h-px grow"></div>
        </div>
      } @else {
        @if (!node().children) {
          <a
            class="nav-menu-item"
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
                [class]="itemClasses()"
                [routerLink]="node().url"
                [title]="t(node().tooltip!)"
                (click)="headerClicked()"
              >
                {{ t(node().title!) }}
                <eamx-icon class="rotating-icon">
                  keyboard_arrow_right
                </eamx-icon>
              </a>
            }
            @if (node().url === null) {
              <button
                class="nav-menu-item heading"
                type="button"
                [attr.aria-pressed]="isExpanded()"
                [class]="itemClasses()"
                [title]="t(node().tooltip!)"
                (click)="headerClicked()"
              >
                {{ t(node().title!) }}
                <eamx-icon class="rotating-icon"
                  >keyboard_arrow_right</eamx-icon
                >
              </button>
            }

            <div class="heading-children" [class]="childrenContainerClasses()">
              @for (node of nodeChildren(); track node.id) {
                <eamx-nav-menu-item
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
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-nav-item', '[class.expanded]': 'isLevel1Expanded()' },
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
  protected readonly isExpanded = linkedSignal({
    source: this.selectedNodes,
    computation: () => this.isParentExpanded() && this.isSelected(),
  });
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
