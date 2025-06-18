import { DataRoutes } from '@eam-js/core';

export const routes = [
  {
    path: '',
    loadComponent: () =>
      import('./posts-overview/posts-overview.component').then(
        m => m.PostsOverviewComponent
      ),
  },
  {
    path: ':slug',
    loadComponent: () =>
      import('./view-post/view-post.component').then(m => m.ViewPostComponent),
  },
] as DataRoutes;
