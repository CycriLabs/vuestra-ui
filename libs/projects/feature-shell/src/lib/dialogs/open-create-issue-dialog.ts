import { Injector, runInInjectionContext } from '@angular/core';
import {
  DEFAULT_DIALOG_CONFIG_PROVIDER,
  Dialog,
} from '@vuestra/components/dialog';
import { loadI18nScope } from '@vuestra/core/i18n';
import {
  loadProjectsTranslation,
  PROJECTS_I18N_SCOPE,
  provideProjectsI18nScope,
} from '../i18n';
import {
  CreateIssueDialog,
  CreateIssueDialogData,
} from './create-issue-dialog';

/**
 * Opens the dialog to create an issue from anywhere in the app, e.g. the
 * command bar. The dialog brings the translations of the projects feature,
 * which only the projects routes load otherwise.
 */
export async function openCreateIssueDialog(
  injector: Injector,
  data: CreateIssueDialogData = {}
): Promise<void> {
  // the dialog translates options while it is created
  await runInInjectionContext(injector, () =>
    loadI18nScope(PROJECTS_I18N_SCOPE, loadProjectsTranslation)
  );
  const dialog = injector.get(Dialog);
  if (dialog.openDialogs.length > 0) {
    return;
  }
  dialog.open(CreateIssueDialog, {
    // as on the projects routes
    ...DEFAULT_DIALOG_CONFIG_PROVIDER.useValue,
    injector: Injector.create({
      providers: [provideProjectsI18nScope()],
      parent: injector,
    }),
    data,
  });
}
