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
  imports: [RouterLink, TranslocoDirective, MatIcon, NavMenuItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'eamx-nav-menu-item',
  templateUrl: 'nav-menu-item.html',
  styleUrls: ['nav-menu-item.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'eamx-nav-item', '[class.expanded]': 'isLevel1Expanded()' },
})
export class NavMenuItem {
  readonly node = input.required<NavigationNode>();
  readonly level = input(1);
  readonly isParentExpanded = input(true, { transform: booleanAttribute });
  readonly selectedNodes = input<NavigationNode[]>([]);

  protected isSelected = linkedSignal({
    source: this.selectedNodes,
    computation: () => this.selectedNodes().indexOf(this.node()) !== -1,
  });
  protected isExpanded = linkedSignal({
    source: this.selectedNodes,
    computation: () => this.isParentExpanded() && this.isSelected(),
  });
  protected nodeChildren = computed(() =>
    (this.node().children || []).filter(n => !n.hidden)
  );

  protected childrenContainerClasses = computed(() => ({
    collapsed: !this.isExpanded(),
    expanded: this.isExpanded(),
    selected: this.isSelected(),
  }));
  protected itemClasses = computed(() => ({
    ['level-' + this.level()]: true,
    ...this.childrenContainerClasses(),
  }));
  protected isLevel1Expanded = computed(
    () => this.level() === 1 && this.isExpanded()
  );

  headerClicked(): void {
    this.isExpanded.set(!this.isExpanded());
  }
}
