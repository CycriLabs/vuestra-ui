import { DataRoutes } from '@vuestra/core/common';

export const PATH_PARAM_POST_SLUG = 'slug';

export const routes = [
  {
    path: '',
    loadComponent: () =>
      import('./posts-overview/posts-overview').then(m => m.PostsOverview),
  },
  {
    path: `:${PATH_PARAM_POST_SLUG}`,
    loadComponent: () => import('./view-post/view-post').then(m => m.ViewPost),
  },
] as DataRoutes;
