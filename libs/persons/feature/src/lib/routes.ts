import { inject } from '@angular/core';
import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { AuthService } from '@vuestra/core/auth';
import { DataRoutes } from '@vuestra/core/common';
import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import {
  ANALYTICS_TAB_PATHS,
  PATH_PARAM_ANALYTICS_TAB,
} from './desk-analytics/desk-analytics-store';
import type { FloorPlanEditor } from './floor-plan-editor/floor-plan-editor';
import { PATH_PARAM_FLOOR_PLAN_ID } from './floor-plan-editor/floor-plan-editor-store';
import {
  BOOKING_STATUS_PATHS,
  PATH_PARAM_BOOKING_STATUS,
} from './my-desk-bookings/my-desk-bookings-store';
import { PATH_PARAM_ORGANIZATION_ID } from './organization-details/organization-details-store';
import { PersonsShell } from './persons-shell';

export const PATH_PARAM_UUID = 'uuid';

export const routes = [
  {
    path: '',
    component: PersonsShell,
    providers: [
      DEFAULT_DIALOG_CONFIG_PROVIDER,
      provideI18nFeatureScope(
        'persons',
        lang => import(`../i18n/${lang}.json`)
      ),
    ],
    children: [
      {
        path: `persons/:${PATH_PARAM_UUID}`,
        loadComponent: () =>
          import('./view-person/view-person').then(m => m.ViewPerson),
        title: 'persons.view-person',
      },
      {
        path: 'persons',
        pathMatch: 'full',
        loadComponent: () =>
          import('./persons-overview/persons-overview').then(
            m => m.PersonsOverview
          ),
        title: 'persons.persons-overview',
      },
      {
        path: 'desk-booking',
        loadComponent: () =>
          import('./desk-booking/desk-booking').then(m => m.DeskBooking),
        title: 'persons.desk-booking',
      },
      {
        path: 'colleagues',
        loadComponent: () =>
          import('./colleagues/my-colleagues').then(m => m.MyColleagues),
        title: 'persons.colleagues-page',
      },
      {
        path: 'office',
        loadComponent: () =>
          import('./office-presence/office-presence').then(
            m => m.OfficePresence
          ),
        title: 'persons.office-page',
      },
      {
        path: 'bookings',
        pathMatch: 'full',
        redirectTo: `bookings/${BOOKING_STATUS_PATHS.UPCOMING}`,
      },
      {
        path: `bookings/:${PATH_PARAM_BOOKING_STATUS}`,
        loadComponent: () =>
          import('./my-desk-bookings/my-desk-bookings').then(
            m => m.MyDeskBookings
          ),
        title: 'persons.bookings',
      },
      {
        path: `:${PATH_PARAM_ORGANIZATION_ID}/desk-bookings`,
        pathMatch: 'full',
        redirectTo: `:${PATH_PARAM_ORGANIZATION_ID}/desk-bookings/${BOOKING_STATUS_PATHS.UPCOMING}`,
      },
      {
        path: `:${PATH_PARAM_ORGANIZATION_ID}/desk-bookings/:${PATH_PARAM_BOOKING_STATUS}`,
        loadComponent: () =>
          import('./organization-desk-bookings/organization-desk-bookings').then(
            m => m.OrganizationDeskBookings
          ),
        title: 'persons.organization-desk-bookings',
      },
      {
        path: `:${PATH_PARAM_ORGANIZATION_ID}/desk-analytics`,
        pathMatch: 'full',
        redirectTo: `:${PATH_PARAM_ORGANIZATION_ID}/desk-analytics/${ANALYTICS_TAB_PATHS.OCCUPANCY}`,
      },
      {
        path: `:${PATH_PARAM_ORGANIZATION_ID}/desk-analytics/:${PATH_PARAM_ANALYTICS_TAB}`,
        loadComponent: () =>
          import('./desk-analytics/desk-analytics').then(m => m.DeskAnalytics),
        title: 'persons.desk-analytics',
      },
      {
        path: `:${PATH_PARAM_ORGANIZATION_ID}/find-desk`,
        loadComponent: () =>
          import('./find-desk/find-desk').then(m => m.FindDesk),
        title: 'persons.find-desk',
      },
      {
        path: `:${PATH_PARAM_ORGANIZATION_ID}/floor-plans/:${PATH_PARAM_FLOOR_PLAN_ID}/edit`,
        loadComponent: () =>
          import('./floor-plan-editor/floor-plan-editor').then(
            m => m.FloorPlanEditor
          ),
        canDeactivate: [
          // after a sign-out in another tab, nothing can be saved any more
          (component: FloorPlanEditor) =>
            !inject(AuthService).isAuthenticated() || component.confirmLeave(),
        ],
        title: 'persons.floor-plan-editor',
      },
      {
        path: `:${PATH_PARAM_ORGANIZATION_ID}`,
        loadComponent: () =>
          import('./organization-details/organization-details').then(
            m => m.OrganizationDetails
          ),
        title: 'persons.organization-details',
      },
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./organizations-overview/organizations-overview').then(
            m => m.OrganizationsOverview
          ),
        title: 'persons.organizations-overview',
      },
    ],
  },
] as DataRoutes;
