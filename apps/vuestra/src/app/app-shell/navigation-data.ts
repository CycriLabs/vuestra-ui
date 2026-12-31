import { computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { PermissionsService } from '@vuestra/access/data-access';
import { NavigationData } from '@vuestra/components/navigation';
import { AuthService } from '@vuestra/core/auth';
import { map, Observable } from 'rxjs';

export function createNavigationData(): Observable<NavigationData> {
  const user = inject(AuthService).user;

  const permissions = inject(PermissionsService);
  const state = computed(() => ({
    user: user(),
    canManageRoles: permissions.has('access.roles.manage'),
  }));

  return toObservable(state).pipe(
    map(({ user, canManageRoles }) => ({
      HiddenNav: [
        {
          title: 'appearance',
          tooltip: 'sec-nav.tooltip-settings-appearance',
          url: 'profile/settings/appearance',
          hidden: !user,
        },
      ],
      TopNav: [
        {
          title: 'blog',
          tooltip: 'sec-nav.tooltip-blog',
          url: 'blog',
        },
        {
          title: 'profile',
          tooltip: 'sec-nav.tooltip-profile',
          url: 'users/profiles',
          hidden: !user,
        },
        {
          title: 'settings',
          tooltip: 'sec-nav.tooltip-settings',
          url: 'profile/settings',
          hidden: !user,
        },
      ],
      SideNav: [
        {
          title: 'general',
          icon: 'home',
          type: 'divider',
        },
        {
          title: 'dashboard',
          tooltip: 'sec-nav.tooltip-dashboard',
          url: 'dashboard',
        },
        {
          title: 'organizations',
          icon: 'people',
          type: 'divider',
          hidden: !user,
        },
        {
          title: 'organizations',
          tooltip: 'sec-nav.tooltip-organizations',
          url: 'organizations',
          hidden: !user,
        },
        {
          title: 'employees',
          tooltip: 'sec-nav.tooltip-employees',
          url: 'organizations/persons',
          hidden: !user,
        },
        {
          title: 'desk-booking',
          tooltip: 'sec-nav.tooltip-desk-booking',
          url: 'organizations/desk-booking',
          hidden: !user,
        },
        {
          title: 'bookings',
          tooltip: 'sec-nav.tooltip-bookings',
          url: 'organizations/bookings',
          hidden: !user,
        },
        {
          title: 'office-presence',
          tooltip: 'sec-nav.tooltip-office-presence',
          url: 'organizations/office',
          hidden: !user,
        },
        {
          title: 'colleagues',
          tooltip: 'sec-nav.tooltip-colleagues',
          url: 'organizations/colleagues',
          hidden: !user,
        },
        {
          title: 'finances',
          icon: 'bar_chart',
          type: 'divider',
          hidden: !user,
        },
        {
          title: 'dashboard',
          tooltip: 'sec-nav.tooltip-financial-dashboard',
          url: 'finances/dashboard',
          hidden: !user,
        },
        {
          title: 'accounts',
          tooltip: 'sec-nav.tooltip-accounts',
          url: 'finances/accounts',
          hidden: !user,
        },
        {
          title: 'transactions',
          tooltip: 'sec-nav.tooltip-transactions',
          url: 'finances/transactions',
          hidden: !user,
        },
        {
          title: 'budgets',
          tooltip: 'sec-nav.tooltip-budgets',
          url: 'finances/budgets',
          hidden: !user,
        },
        {
          title: 'reports',
          tooltip: 'sec-nav.tooltip-reports',
          url: 'finances/reports',
          hidden: !user,
        },
        {
          title: 'dividends',
          tooltip: 'sec-nav.tooltip-dividends',
          url: 'finances/dividends',
          hidden: !user,
        },
        {
          title: 'earnings',
          tooltip: 'sec-nav.tooltip-earnings',
          url: 'finances/earnings',
          hidden: !user,
        },
        {
          title: 'watchlist',
          tooltip: 'sec-nav.tooltip-watchlist',
          url: 'finances/watchlist',
          hidden: !user,
        },
        {
          title: 'notes',
          icon: 'edit_note',
          type: 'divider',
          hidden: !user,
        },
        {
          title: 'notes-home',
          tooltip: 'sec-nav.tooltip-notes',
          url: 'notes',
          hidden: !user,
        },
        {
          title: 'document-management',
          icon: 'docs',
          type: 'divider',
          hidden: !user,
        },
        {
          title: 'dashboard',
          tooltip: 'sec-nav.tooltip-document-dashboard',
          url: 'documents',
          hidden: !user,
        },
        {
          title: 'documents',
          tooltip: 'sec-nav.tooltip-documents',
          url: 'documents/documents-manager',
          hidden: !user,
        },
        {
          title: 'projects',
          icon: 'work',
          type: 'divider',
          hidden: !user,
        },
        {
          title: 'overview',
          tooltip: 'sec-nav.tooltip-project-management',
          url: 'projects',
          hidden: !user,
        },
        {
          title: 'issues',
          tooltip: 'sec-nav.tooltip-issue-management',
          url: 'projects/issues',
          hidden: !user,
        },
        {
          title: 'agent-sessions',
          tooltip: 'sec-nav.tooltip-agent-sessions',
          url: 'agent-sessions',
          hidden: !user,
        },
        {
          title: 'service-desk',
          icon: 'group',
          type: 'divider',
          hidden: !user,
        },
        {
          title: 'tickets',
          tooltip: 'sec-nav.tooltip-ticket-management',
          url: 'tickets',
          hidden: !user,
        },
        {
          title: 'customers',
          tooltip: 'sec-nav.tooltip-customer-management',
          hidden: !user,
          children: [
            {
              title: 'overview',
              tooltip: 'sec-nav.tooltip-list-customers',
              url: 'customers',
              hidden: !user,
            },
          ],
        },
        {
          title: 'system',
          icon: 'settings_applications',
          type: 'divider',
          hidden: !user,
        },
        {
          title: 'batch-jobs',
          tooltip: 'sec-nav.tooltip-batch-jobs',
          url: 'batches',
          hidden: !user,
        },
        {
          title: 'roles-admin',
          tooltip: 'sec-nav.tooltip-roles',
          url: 'users/roles',
          hidden: !canManageRoles,
        },
      ],
    }))
  );
}
