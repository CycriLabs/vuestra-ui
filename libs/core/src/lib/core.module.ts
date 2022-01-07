import { NgModule, Optional, SkipSelf } from '@angular/core';
import { HttpModule } from '@eam-js/common/http';
import { EffectsModule } from '@ngrx/effects';
import { RouterState, StoreRouterConnectingModule } from '@ngrx/router-store';
import { StoreModule } from '@ngrx/store';
import { storeDevtoolsModule } from './build-specifics';
import { EnsureModuleLoadedOnceGuard } from './ensure-module-loaded-once-guard';
import { AppEffects } from './state/app/app.effects';
import { reducers } from './state/core.state';
import { NavigationEffects } from './state/navigation/navigation.effects';
import { SettingsEffects } from './state/settings/settings.effects';

@NgModule({
  imports: [
    HttpModule.forRoot(),
    StoreModule.forRoot(reducers, {
      runtimeChecks: {
        strictActionImmutability: true,
        strictStateImmutability: true,
        strictActionSerializability: true,
        strictStateSerializability: true,
        strictActionTypeUniqueness: true,
        strictActionWithinNgZone: true,
      },
    }),
    EffectsModule.forRoot([AppEffects, NavigationEffects, SettingsEffects]),
    storeDevtoolsModule,
    StoreRouterConnectingModule.forRoot({
      routerState: RouterState.Minimal,
    }),
  ],
})
export class CoreModule extends EnsureModuleLoadedOnceGuard {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    super(parentModule);
  }
}
