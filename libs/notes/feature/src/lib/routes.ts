import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@eam-js/components/dialog';
import { DataRoutes } from '@eam-js/core/common';
import { provideI18nFeatureScope } from '@eam-js/core/i18n';
import { NotesShell } from './shell/notes-shell';
import { CaptureService } from './state/capture-service';
import { NotesActions } from './state/notes-actions';

export const routes = [
  {
    path: '',
    component: NotesShell,
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
      NotesActions,
      CaptureService,
      provideI18nFeatureScope(
        'notes-app',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [],
  },
] as DataRoutes;
