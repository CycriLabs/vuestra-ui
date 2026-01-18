import { DataRoutes } from '@eam-js/core/common';

export const componentRoutes: DataRoutes = [
  {
    path: 'avatar',
    loadComponent: () =>
      import('./documentation/components/avatar-docs').then(m => m.AvatarDocs),
    title: 'Avatar',
  },
  {
    path: 'avatar-group',
    loadComponent: () =>
      import('./documentation/components/avatar-group-docs').then(
        m => m.AvatarGroupDocs
      ),
    title: 'Avatar Group',
  },
  {
    path: 'badge',
    loadComponent: () =>
      import('./documentation/components/badge-docs').then(m => m.BadgeDocs),
    title: 'Badge',
  },
  {
    path: 'button',
    loadComponent: () =>
      import('./documentation/components/button-docs').then(m => m.ButtonDocs),
    title: 'Button',
  },
  {
    path: 'card',
    loadComponent: () =>
      import('./documentation/components/card-docs').then(m => m.CardDocs),
    title: 'Card',
  },
  {
    path: 'checkbox',
    loadComponent: () =>
      import('./documentation/components/checkbox-docs').then(
        m => m.CheckboxDocs
      ),
    title: 'Checkbox',
  },
  {
    path: 'divider',
    loadComponent: () =>
      import('./documentation/components/divider-docs').then(
        m => m.DividerDocs
      ),
    title: 'Divider',
  },
  {
    path: 'empty-state',
    loadComponent: () =>
      import('./documentation/components/empty-state-docs').then(
        m => m.EmptyStateDocs
      ),
    title: 'Empty State',
  },
  {
    path: 'file-upload',
    loadComponent: () =>
      import('./documentation/components/file-upload-docs').then(
        m => m.FileUploadDocs
      ),
    title: 'File Upload',
  },
  {
    path: 'form-field',
    loadComponent: () =>
      import('./documentation/components/form-field-docs').then(
        m => m.FormFieldDocs
      ),
    title: 'Form Field',
  },
  {
    path: 'icon',
    loadComponent: () =>
      import('./documentation/components/icon-docs').then(m => m.IconDocs),
    title: 'Icon',
  },
  {
    path: 'input',
    loadComponent: () =>
      import('./documentation/components/input-docs').then(m => m.InputDocs),
    title: 'Input',
  },
  {
    path: 'interactive-datepicker',
    loadComponent: () =>
      import('./documentation/components/interactive-datepicker-docs').then(
        m => m.InteractiveDatepickerDocs
      ),
    title: 'Interactive Datepicker',
  },
  {
    path: 'notification',
    loadComponent: () =>
      import('./documentation/components/notification-docs').then(
        m => m.NotificationDocs
      ),
    title: 'Notification',
  },
  {
    path: 'popover',
    loadComponent: () =>
      import('./documentation/components/popover-docs').then(
        m => m.PopoverDocs
      ),
    title: 'Popover',
  },
  {
    path: 'progress',
    loadComponent: () =>
      import('./documentation/components/progress-docs').then(
        m => m.ProgressDocs
      ),
    title: 'Progress',
  },
  {
    path: 'radio-group',
    loadComponent: () =>
      import('./documentation/components/radio-group-docs').then(
        m => m.RadioGroupDocs
      ),
    title: 'Radio Group',
  },
  {
    path: 'side-panel',
    loadComponent: () =>
      import('./documentation/components/side-panel-docs').then(
        m => m.SidePanelDocs
      ),
    title: 'Side Panel',
  },
  {
    path: 'stat',
    loadComponent: () =>
      import('./documentation/components/stat-docs').then(m => m.StatDocs),
    title: 'Stat',
  },
  {
    path: 'switch',
    loadComponent: () =>
      import('./documentation/components/switch-docs').then(m => m.SwitchDocs),
    title: 'Switch',
  },
  {
    path: 'textarea',
    loadComponent: () =>
      import('./documentation/components/textarea-docs').then(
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
          import('./documentation/typography-docs').then(m => m.TypographyDocs),
        title: 'Typography',
      },
      ...componentRoutes,
      ...chartRoutes,
    ],
  },
] as DataRoutes;
