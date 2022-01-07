import { NgModule } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AuthDataAccessModule } from '@eam-js/auth/data-access';
import { API_CONTEXT, BASE_URI } from '@eam-js/common/http';
import { LoggingModule } from '@eam-js/common/logging';
import { ErrorsModule } from '@eam-js/components/error';
import { ToastModule } from '@eam-js/components/toast';
import { CoreModule } from '@eam-js/core';
import { environment } from '../environments/environment';
import { AppRoutingModule } from './app-routing.module';
import { AppShellComponent } from './containers/app-shell/app-shell.component';
import { AppShellModule } from './containers/app-shell/app-shell.module';

@NgModule({
  imports: [
    BrowserAnimationsModule,
    LoggingModule.forRoot({
      level: environment.loggerLevel,
      details: !environment.production,
    }),
    CoreModule,
    AuthDataAccessModule.forRoot(),
    ErrorsModule,
    ToastModule, // TODO: check if this can be moved to modules needing it
    AppRoutingModule,
    AppShellModule,
  ],
  providers: [
    {
      provide: BASE_URI,
      useValue: environment.baseUrlRest ?? '',
    },
    {
      provide: API_CONTEXT,
      useValue: '',
    },
  ],
  bootstrap: [AppShellComponent],
})
export class AppModule {}
