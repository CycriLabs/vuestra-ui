import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import { NgModule } from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { TitleStrategy } from '@angular/router';
import { AuthDataAccessModule } from '@eam-js/auth/data-access';
import { API_CONTEXT, BASE_URI } from '@eam-js/common/http';
import { LoggingModule } from '@eam-js/common/logging';
import { ErrorsModule } from '@eam-js/components/error';
import { SelectModule } from '@eam-js/components/select';
import { ToastModule } from '@eam-js/components/toast';
import { AppTitleStrategy, CoreModule } from '@eam-js/core';
import { environment } from '../environments/environment';
import { AppRoutingModule } from './app-routing.module';
import { AppShellComponent } from './containers/app-shell/app-shell.component';
import { AppShellModule } from './containers/app-shell/app-shell.module';
import { TranslocoRootModule } from './transloco-root.module';

@NgModule({
  imports: [
    BrowserAnimationsModule,
    LoggingModule.forRoot({
      level: environment.loggerLevel,
      details: !environment.production,
    }),
    CoreModule,
    TranslocoRootModule,
    AuthDataAccessModule.forRoot(),
    ErrorsModule,
    // TODO: check if this can be moved to modules needing it
    ToastModule,
    // TODO: should be in lazy loaded modules, but not working for the momement
    // see https://github.com/ng-select/ng-select/issues/1464 for details
    SelectModule,

    // app
    AppRoutingModule,
    AppShellModule,
  ],
  providers: [
    { provide: TitleStrategy, useClass: AppTitleStrategy },
    {
      provide: BASE_URI,
      useValue: environment.baseUrlRest ?? '',
    },
    {
      provide: API_CONTEXT,
      useValue: '',
    },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline' },
    },
    {
      provide: DATE_PIPE_DEFAULT_OPTIONS,
      useValue: { dateFormat: 'yyyy-MM-dd HH:mm:ss' },
    },
  ],
  bootstrap: [AppShellComponent],
})
export class AppModule {}
