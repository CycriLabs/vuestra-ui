import { DocumentsDashboard } from './documents-dashboard';
import { DocumentsManager } from './documents-manager';

export const routes = [
  {
    path: 'dashboard',
    component: DocumentsDashboard,
    title: 'documents.dashboard',
  },
  {
    path: 'documents-manager',
    component: DocumentsManager,
    title: 'documents.manager',
  },
];
