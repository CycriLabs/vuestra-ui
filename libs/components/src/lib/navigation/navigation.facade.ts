import { inject, Injectable } from '@angular/core';
import { map } from 'rxjs';
import { NavigationService } from './navigation.service';

@Injectable({ providedIn: 'root' })
export class NavigationFacade {
  private readonly navigationService = inject(NavigationService);

  readonly topNavNodes$ = this.navigationService.navigationViews$.pipe(
    map(views => views['TopNav'])
  );
  readonly sideNavNodes$ = this.navigationService.navigationViews$.pipe(
    map(views => views['SideNav'])
  );
  readonly currentSideNavNode$ = this.navigationService.currentNodes$.pipe(
    map(nodes => nodes['SideNav'])
  );
  readonly loading = this.navigationService.loading;
}
