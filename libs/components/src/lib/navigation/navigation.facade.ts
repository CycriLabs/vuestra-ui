import { computed, inject, Injectable } from '@angular/core';
import { NavigationService } from './navigation.service';

@Injectable()
export class NavigationFacade {
  private readonly navigationService = inject(NavigationService);

  readonly loading = this.navigationService.loading;
  readonly topNavNodes = computed(
    () => this.navigationService.navigationViews()['TopNav'] || []
  );
  readonly sideNavNodes = computed(
    () => this.navigationService.navigationViews()['SideNav'] || []
  );
  readonly currentSideNavNode = computed(
    () => this.navigationService.currentNodes()['SideNav'] || { nodes: [] }
  );
}
