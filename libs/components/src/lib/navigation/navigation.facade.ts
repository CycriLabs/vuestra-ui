import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { pluck } from 'rxjs/operators';
import { NavigationService } from './navigation.service';

@Injectable({ providedIn: 'root' })
export class NavigationFacade {
  private _isSidenavOpen$ = new BehaviorSubject<boolean>(true);

  isSidenavOpen$ = this._isSidenavOpen$.asObservable();
  sideNavNodes$ = this.navigationService.navigationViews$.pipe(
    pluck('SideNav')
  );
  currentSideNavNode$ = this.navigationService.currentNodes$.pipe(
    pluck('SideNav')
  );

  constructor(private readonly navigationService: NavigationService) {}

  toggleSidenav() {
    this._isSidenavOpen$.next(!this._isSidenavOpen$.value);
  }

  hideSidenav() {
    this._isSidenavOpen$.next(false);
  }
}
