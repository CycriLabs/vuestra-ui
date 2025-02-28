import { inject, Injectable, signal } from '@angular/core';
import { map } from 'rxjs';
import { NavigationService } from './navigation.service';

@Injectable({ providedIn: 'root' })
export class NavigationFacade {
  #navigationService = inject(NavigationService);

  #isSidenavOpen = signal(true);

  topNavNodes$ = this.#navigationService.navigationViews$.pipe(
    map(views => views['TopNav'])
  );
  sideNavNodes$ = this.#navigationService.navigationViews$.pipe(
    map(views => views['SideNav'])
  );
  currentSideNavNode$ = this.#navigationService.currentNodes$.pipe(
    map(nodes => nodes['SideNav'])
  );
  loading = this.#navigationService.loading;

  toggleSidenav() {
    this.#isSidenavOpen.set(!this.#isSidenavOpen());
  }

  get isSidenavOpen() {
    return this.#isSidenavOpen.asReadonly();
  }
}
