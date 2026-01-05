import { DataRoutes } from '@eam-js/core/common';

export const componentRoutes: DataRoutes = [
  {
    path: 'avatar',
    loadComponent: () =>
      import('./documentation/avatar-docs/avatar-docs').then(m => m.AvatarDocs),
    title: 'Avatar',
  },
  {
    path: 'avatar-group',
    loadComponent: () =>
      import('./documentation/avatar-group-docs/avatar-group-docs').then(
        m => m.AvatarGroupDocs
      ),
    title: 'Avatar Group',
  },
  {
    path: 'badge',
    loadComponent: () =>
      import('./documentation/badge-docs/badge-docs').then(m => m.BadgeDocs),
    title: 'Badge',
  },
  {
    path: 'button',
    loadComponent: () =>
      import('./documentation/button-docs/button-docs').then(m => m.ButtonDocs),
    title: 'Button',
  },
  {
    path: 'card',
    loadComponent: () =>
      import('./documentation/card-docs/card-docs').then(m => m.CardDocs),
    title: 'Card',
  },
  {
    path: 'divider',
    loadComponent: () =>
      import('./documentation/divider-docs/divider-docs').then(
        m => m.DividerDocs
      ),
    title: 'Divider',
  },
  {
    path: 'empty-state',
    loadComponent: () =>
      import('./documentation/empty-state-docs/empty-state-docs').then(
        m => m.EmptyStateDocs
      ),
    title: 'Empty State',
  },
  {
    path: 'file-upload',
    loadComponent: () =>
      import('./documentation/file-upload-docs/file-upload-docs').then(
        m => m.FileUploadDocs
      ),
    title: 'File Upload',
  },
  {
    path: 'form-field',
    loadComponent: () =>
      import('./documentation/form-field-docs/form-field-docs').then(
        m => m.FormFieldDocs
      ),
    title: 'Form Field',
  },
  {
    path: 'icon',
    loadComponent: () =>
      import('./documentation/icon-docs/icon-docs').then(m => m.IconDocs),
    title: 'Icon',
  },
  {
    path: 'input',
    loadComponent: () =>
      import('./documentation/input-docs/input-docs').then(m => m.InputDocs),
    title: 'Input',
  },
  {
    path: 'interactive-datepicker',
    loadComponent: () =>
      import('./documentation/interactive-datepicker-docs/interactive-datepicker-docs').then(
        m => m.InteractiveDatepickerDocs
      ),
    title: 'Interactive Datepicker',
  },
  {
    path: 'label',
    loadComponent: () =>
      import('./documentation/label-docs/label-docs').then(m => m.LabelDocs),
    title: 'Label',
  },
  {
    path: 'notification',
    loadComponent: () =>
      import('./documentation/notification-doc/notification-docs').then(
        m => m.NotificationDocs
      ),
    title: 'Notification',
  },
  {
    path: 'popover',
    loadComponent: () =>
      import('./documentation/popover-docs/popover-docs').then(
        m => m.PopoverDocs
      ),
    title: 'Popover',
  },
  {
    path: 'side-panel',
    loadComponent: () =>
      import('./documentation/side-panel-docs/side-panel-docs').then(
        m => m.SidePanelDocs
      ),
    title: 'Side Panel',
  },
  {
    path: 'stat',
    loadComponent: () =>
      import('./documentation/stat-docs/stat-docs').then(m => m.StatDocs),
    title: 'Stat',
  },
  {
    path: 'textarea',
    loadComponent: () =>
      import('./documentation/textarea-docs/textarea-docs').then(
        m => m.TextareaDocs
      ),
    title: 'Textarea',
  },
];

export const chartRoutes: DataRoutes = [
  {
    path: 'donut-chart',
    loadComponent: () =>
      import('./documentation/charts/donut-chart-docs').then(
        m => m.DonutChartDocs
      ),
    title: 'Donut Chart',
  },
  {
    path: 'line-chart',
    loadComponent: () =>
      import('./documentation/charts/line-chart-docs').then(
        m => m.LineChartDocs
      ),
    title: 'Line Chart',
  },
];

export const routes = [
  {
    path: '',
    loadComponent: () =>
      import('./documentation-shell').then(m => m.DocumentationShell),
    title: 'Documentation',
    children: [
      {
        path: 'components',
        loadComponent: () =>
          import('./documentation/components-overview').then(
            m => m.ComponentsOverview
          ),
        title: 'Components Overview',
      },
      {
        path: 'getting-started',
        loadComponent: () =>
          import('./documentation/getting-started').then(m => m.GettingStarted),
        title: 'Getting Started',
      },
      {
        path: 'typography',
        loadComponent: () =>
          import('./documentation/typography/typography-docs').then(
            m => m.TypographyDocs
          ),
        title: 'Typography',
      },
      ...componentRoutes,
      ...chartRoutes,
    ],
  },
] as DataRoutes;
