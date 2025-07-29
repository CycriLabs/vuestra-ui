import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Renderer2,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NavigationNode } from '../navigation.model';

@Component({
  imports: [NgClass, RouterLink, TranslocoDirective, MatIcon, NavItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'eamx-nav-item',
  templateUrl: 'nav-item.component.html',
  styleUrls: ['nav-item.component.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'eamx-nav-item', '[class.expanded]': 'isLevel1Expanded()' },
})
export class NavItemComponent {
  node = input.required<NavigationNode>();
  level = input(1);
  isParentExpanded = input(true, { transform: booleanAttribute });
  selectedNodes = input<NavigationNode[]>([]);

  elementRef = inject(ElementRef);
  renderer = inject(Renderer2);

  isSelected = linkedSignal({
    source: this.selectedNodes,
    computation: () => this.selectedNodes().indexOf(this.node()) !== -1,
  });
  isExpanded = linkedSignal({
    source: this.selectedNodes,
    computation: () => this.isParentExpanded() && this.isSelected(),
  });
  nodeChildren = computed(() =>
    (this.node().children || []).filter(n => !n.hidden)
  );

  childrenContainerClasses = computed(() => ({
    collapsed: !this.isExpanded(),
    expanded: this.isExpanded(),
    selected: this.isSelected(),
  }));
  itemClasses = computed(() => ({
    ['level-' + this.level()]: true,
    ...this.childrenContainerClasses(),
  }));
  isLevel1Expanded = computed(() => this.level() === 1 && this.isExpanded());

  headerClicked(): void {
    this.isExpanded.set(!this.isExpanded());
  }
}
