import { ViewProfileComponent } from './view-profile.component';

const routes = [
  { path: ':id', component: ViewProfileComponent, title: 'Profile' },
  { path: '', component: ViewProfileComponent, title: 'Profile' },
];

export default routes;
