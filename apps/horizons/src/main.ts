import { bootstrapApplication } from '@angular/platform-browser';
import { AppShell } from '@horizons/app-shell/app-shell.ng';
import { appConfig } from '@horizons/app.config';

bootstrapApplication(AppShell, appConfig).catch(err => console.error(err));
