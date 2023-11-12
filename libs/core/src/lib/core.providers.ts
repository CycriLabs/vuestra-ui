import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideHttp } from '@eam-js/common/http';
import { provideEffects } from '@ngrx/effects';
import { RouterState, provideRouterStore } from '@ngrx/router-store';
import { provideStore } from '@ngrx/store';
import { storeDevtoolsProvider } from './build-specifics';
import { reducers } from './state/core.state';
import { NavigationEffects } from './state/navigation/navigation.effects';
import { SettingsEffects } from './state/settings/settings.effects';

export function provideCore(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideHttp(),
    provideStore(reducers, {
      runtimeChecks: {
        strictActionImmutability: true,
        strictStateImmutability: true,
        strictActionSerializability: true,
        strictStateSerializability: true,
        strictActionTypeUniqueness: true,
        strictActionWithinNgZone: true,
      },
    }),
    provideEffects([NavigationEffects, SettingsEffects]),
    storeDevtoolsProvider,
    provideRouterStore({
      routerState: RouterState.Minimal,
    }),
  ]);
}
