import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import { AgentSessionsShell } from './agent-sessions-shell';

export const routes = [
  {
    path: '',
    component: AgentSessionsShell,
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
      provideI18nFeatureScope(
        'agentSessions',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./sessions-overview/sessions-overview').then(
            m => m.SessionsOverview
          ),
        title: 'agentSessions.overview',
      },
    ],
  },
] as DataRoutes;
