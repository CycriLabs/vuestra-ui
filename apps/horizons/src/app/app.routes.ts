import { Routes } from '@angular/router';
import { DocumentationShell } from '@horizons/documentation-shell/documentation-shell.ng';
import { LandingShell } from '@horizons/landing-shell/landing-shell.ng';

export const appRoutes: Routes = [
  { path: '', component: LandingShell, pathMatch: 'full' },
  {
    path: '',
    component: DocumentationShell,
    children: [],
  },
];
