import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NavigationNode } from '../models';

@Component({
  selector: 'eamx-nav-menu-item',
  imports: [RouterLink, TranslocoDirective, MatIcon, NavMenuItem],
  templateUrl: 'nav-menu-item.html',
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
