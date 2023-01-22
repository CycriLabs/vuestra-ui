import { ViewProfileComponent } from './view-profile.component';

export const routes = [
  { path: ':id', component: ViewProfileComponent, title: 'Profile' },
  { path: '', component: ViewProfileComponent, title: 'Profile' },
];
