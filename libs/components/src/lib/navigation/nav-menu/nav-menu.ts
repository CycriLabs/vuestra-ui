import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SkeletonComponent } from '../../skeleton';
import { NavMenuItem } from '../nav-menu-item/nav-menu-item';
import { NavigationFacade } from '../navigation.facade';

@Component({
  imports: [MatIconModule, SkeletonComponent, NavMenuItem],
  selector: 'eamx-nav-menu',
  template: `
    @if (loading()) {
      <div class="d-flex flex-column gap-2">
        @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
          <div class="d-flex justify-content-between p-2">
            <eamx-skeleton width="200px" height="16px" />
            <eamx-skeleton type="circle" size="16px" />
          </div>
        }
      </div>
    } @else {
      @let currentNodes = currentNode().nodes || [];
      @for (node of filteredNodes(); track node.id) {
        <eamx-nav-menu-item [node]="node" [selectedNodes]="currentNodes" />
      }
    }
  `,
  styles: [
    `
      .eamx-nav-menu {
        display: block;
      }

      .eamx-nav-menu > .eamx-nav-item {
        border-left: 4px solid transparent;

        &.expanded {
          color: var(--mat-sys-primary);
          background-color: var(--mat-sys-surface);
          border-left: 4px solid var(--mat-sys-primary);
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'eamx-nav-menu' },
})
export class NavMenu {
  private readonly navigationFacade = inject(NavigationFacade);

  protected readonly filteredNodes = computed(() =>
    this.navigationFacade.sideNavNodes().filter(n => !n.hidden)
  );
  protected readonly currentNode = this.navigationFacade.currentSideNavNode;
  protected readonly loading = this.navigationFacade.loading;
}
