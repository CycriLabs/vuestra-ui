import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core';
import { map } from 'rxjs/operators';
import { NavigationFacade } from '../navigation.facade';

@Component({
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
