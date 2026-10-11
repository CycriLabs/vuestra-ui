import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { SkeletonComponent } from '../../skeleton';
import { NavMenuItem } from '../nav-menu-item/nav-menu-item';
import { NavigationFacade } from '../navigation.facade';

@Component({
  selector: 'vx-nav-menu',
  imports: [SkeletonComponent, NavMenuItem],
  template: `
    @if (loading()) {
      <div class="flex flex-col gap-2">
        @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
          <div class="flex justify-between p-2">
            <vx-skeleton height="16px" width="200px" />
            <vx-skeleton size="16px" type="circle" />
          </div>
        }
      </div>
    } @else {
      @let currentNodes = currentNode().nodes || [];
      @for (node of filteredNodes(); track node.id) {
        <vx-nav-menu-item [node]="node" [selectedNodes]="currentNodes" />
      }
    }
  `,
  styles: [
    `
      .vx-nav-menu {
        display: block;
      }

      .vx-nav-menu > .vx-nav-item {
        border-left: 4px solid transparent;

        &.expanded {
          color: var(--mat-sys-primary);
          background-color: var(--mat-sys-surface);
          border-left: 4px solid var(--mat-sys-primary);
        }
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'vx-nav-menu' },
})
export class NavMenu {
  private readonly navigationFacade = inject(NavigationFacade);

  protected readonly filteredNodes = computed(() =>
    this.navigationFacade.sideNavNodes().filter(n => !n.hidden)
  );
  protected readonly currentNode = this.navigationFacade.currentSideNavNode;
  protected readonly loading = this.navigationFacade.loading;
}
