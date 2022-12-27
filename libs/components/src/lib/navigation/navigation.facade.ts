import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';
import { NavigationService } from './navigation.service';

@Injectable({ providedIn: 'root' })
export class NavigationFacade {
  private _isSidenavOpen$ = new BehaviorSubject<boolean>(true);

  isSidenavOpen$ = this._isSidenavOpen$.asObservable();
  sideNavNodes$ = this.navigationService.navigationViews$.pipe(
    map(views => views['SideNav'])
  );
  currentSideNavNode$ = this.navigationService.currentNodes$.pipe(
    map(nodes => nodes['SideNav'])
  );
  loading$ = this.navigationService.loading$;

  constructor(private readonly navigationService: NavigationService) {}

  toggleSidenav() {
    this._isSidenavOpen$.next(!this._isSidenavOpen$.value);
  }
}
