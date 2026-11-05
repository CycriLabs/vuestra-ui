import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import { NotesShell } from './shell/notes-shell';
import { NoteExporter } from './export/note-exporter';
import { CaptureService } from './state/capture-service';
import { NotesActions } from './state/notes-actions';

export const routes = [
  {
    path: '',
    component: NotesShell,
    providers: [
      NotesActions,
      CaptureService,
      NoteExporter,
      provideI18nFeatureScope(
        'notes-app',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: 'search',
        loadComponent: () =>
          import('./search/notes-search').then(m => m.NotesSearch),
        title: 'notesApp.search.title',
      },
      {
        path: 'n/:id',
        loadComponent: () => import('./editor/note-page').then(m => m.NotePage),
        title: 'notesApp.note',
      },
      {
        path: 'notebook/:notebookId',
        loadComponent: () =>
          import('./list/notes-list-page').then(m => m.NotesListPage),
        data: { view: 'notebook' },
        title: 'notesApp.views.notebook',
      },
      {
        path: 'tag/:tag',
        loadComponent: () =>
          import('./list/notes-list-page').then(m => m.NotesListPage),
        data: { view: 'tag' },
        title: 'notesApp.views.tag',
      },
      ...(
        ['all', 'inbox', 'pinned', 'scratch', 'archive', 'trash'] as const
      ).map(view => ({
        path: view,
        loadComponent: () =>
          import('./list/notes-list-page').then(m => m.NotesListPage),
        data: { view },
        title: `notesApp.views.${view}`,
      })),
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./home/notes-home').then(m => m.NotesHome),
        title: 'notesApp.views.home',
      },
    ],
  },
] as DataRoutes;
