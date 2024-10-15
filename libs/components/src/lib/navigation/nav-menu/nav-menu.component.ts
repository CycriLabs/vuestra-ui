import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { map } from 'rxjs';
import { SkeletonComponent } from '../../skeleton';
import { NavItemComponent } from '../nav-item/nav-item.component';
import { NavigationFacade } from '../navigation.facade';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    SkeletonComponent,
    NavItemComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'eamx-nav-menu',
  templateUrl: 'nav-menu.component.html',
  styleUrls: ['nav-menu.component.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'eamx-nav-menu' },
})
export class NavMenuComponent {
  filteredNodes$ = this.navigationFacade.sideNavNodes$.pipe(
    map(nodes => nodes.filter(n => !n.hidden))
  );
  currentNode$ = this.navigationFacade.currentSideNavNode$;
  loading$ = this.navigationFacade.loading$;

  constructor(private readonly navigationFacade: NavigationFacade) {}
}
