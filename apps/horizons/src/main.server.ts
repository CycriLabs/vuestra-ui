import { bootstrapApplication } from '@angular/platform-browser';
import { AppShell } from './app/app-shell/app-shell.ng';
import { config } from './app/app.config.server';

const bootstrap = () => bootstrapApplication(AppShell, config);

export default bootstrap;
