import { bootstrapApplication } from '@angular/platform-browser';
import { AppShell } from './app/app-shell/app-shell';
import { appConfig } from './app/app.config';

bootstrapApplication(AppShell, appConfig).catch(err =>
  // eslint-disable-next-line no-console
  console.error(err)
);
