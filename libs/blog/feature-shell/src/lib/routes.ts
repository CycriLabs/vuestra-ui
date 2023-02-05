import { DataRoutes } from '@eam-js/core';
import { PostsOverviewComponent } from './posts-overview/posts-overview.component';
import { ViewPostComponent } from './view-post/view-post.component';

export const routes = [
  { path: '', component: PostsOverviewComponent },
  { path: ':slug', component: ViewPostComponent },
] as DataRoutes;
