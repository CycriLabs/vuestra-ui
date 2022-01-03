import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AuthEffects } from './+state/auth.effects';
import { AuthFacade } from './+state/auth.facade';
import { authFeature } from './+state/auth.reducer';
import { AuthApiService } from './auth-api.service';
import { AuthConfiguration, AUTH_CONFIG, defaultConfig } from './auth-config';
import { AuthErrorInterceptor } from './auth-error.interceptor';
import { AuthHeaderInterceptor } from './auth-header.interceptor';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(authFeature),
    EffectsModule.forFeature([AuthEffects]),
  ],
})
export class AuthDataAccessModule {
  static forRoot(
    config?: Partial<AuthConfiguration> | null | undefined
  ): ModuleWithProviders<AuthDataAccessModule> {
    return {
      ngModule: AuthDataAccessModule,
      providers: [
        {
          provide: AUTH_CONFIG,
          useValue: Object.assign({}, defaultConfig, config),
        },
        AuthApiService,
        AuthFacade,
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthHeaderInterceptor,
          multi: true,
        },
        {
          provide: HTTP_INTERCEPTORS,
          useClass: AuthErrorInterceptor,
          multi: true,
        },
      ],
    };
  }
}
