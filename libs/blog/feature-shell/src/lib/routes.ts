import { DataRoutes } from '@eam-js/core/common';

export const PATH_PARAM_POST_SLUG = 'slug';

export const routes = [
  {
    path: '',
    loadComponent: () =>
      import('./posts-overview/posts-overview.component').then(
        m => m.PostsOverviewComponent
      ),
  },
  {
    path: `:${PATH_PARAM_POST_SLUG}`,
    loadComponent: () =>
      import('./view-post/view-post.component').then(m => m.ViewPostComponent),
  },
] as DataRoutes;
