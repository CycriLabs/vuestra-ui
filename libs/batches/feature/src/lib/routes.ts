import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import { PATH_PARAM_EXECUTION_ID, PATH_PARAM_JOB_NAME } from './batches-params';
import { BatchesShell } from './batches-shell';

export const routes = [
  {
    path: '',
    component: BatchesShell,
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
      provideI18nFeatureScope(
        'batches',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: 'jobs',
        loadComponent: () =>
          import('./jobs/batch-jobs-overview').then(m => m.BatchJobsOverview),
        title: 'batches.jobs',
      },
      {
        path: `jobs/:${PATH_PARAM_JOB_NAME}`,
        loadComponent: () =>
          import('./jobs/batch-job-detail').then(m => m.BatchJobDetail),
        title: 'batches.job',
      },
      {
        path: 'executions',
        loadComponent: () =>
          import('./executions/batch-executions-history').then(
            m => m.BatchExecutionsHistory
          ),
        title: 'batches.executions',
      },
      {
        path: `executions/:${PATH_PARAM_EXECUTION_ID}`,
        loadComponent: () =>
          import('./executions/batch-execution-detail').then(
            m => m.BatchExecutionDetail
          ),
        title: 'batches.execution',
      },
      {
        path: '',
        redirectTo: 'jobs',
        pathMatch: 'full',
      },
    ],
  },
] as DataRoutes;
