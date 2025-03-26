import { bootstrapApplication } from '@angular/platform-browser';
import { AppShell } from '@horizons/app-shell/app-shell.ng';
import { config } from '@horizons/app.config.server';

const bootstrap = () => bootstrapApplication(AppShell, config);

export default bootstrap;
