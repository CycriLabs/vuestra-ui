import { DataRoutes } from '@vuestra/core/common';

export interface ComponentGroup {
  readonly id: string;
  readonly title: string;
  readonly routes: DataRoutes;
}

export const proRoutes: DataRoutes = [
  {
    path: 'board',
    loadComponent: () =>
      import('./documentation/pro/board-docs').then(m => m.BoardDocs),
    title: 'Board',
    data: {
      description:
        'Move cards between columns and swimlanes by drag & drop, e.g. on a Kanban board.',
    },
  },
  {
    path: 'floor-editor',
    loadComponent: () =>
      import('./documentation/pro/floor-editor-docs').then(
        m => m.FloorEditorDocs
      ),
    title: 'Floor Editor',
    data: {
      description:
        'Draw and edit 2D floor plans with walls, openings, furniture and markers.',
    },
  },
  {
    path: 'infinite-canvas',
    loadComponent: () =>
      import('./documentation/pro/infinite-canvas-docs').then(
        m => m.InfiniteCanvasDocs
      ),
    title: 'Infinite Canvas',
    data: {
      description: 'Whiteboard with cards, images, links and handwriting.',
    },
  },
  {
    path: 'ink',
    loadComponent: () =>
      import('./documentation/pro/ink-docs').then(m => m.InkDocs),
    title: 'Ink',
    data: {
      description:
        'Handwriting layer and toolbar for pens, highlighter and eraser.',
    },
  },
  {
    path: 'pdf-annotator',
    loadComponent: () =>
      import('./documentation/pro/pdf-annotator-docs').then(
        m => m.PdfAnnotatorDocs
      ),
    title: 'PDF Annotator',
    data: {
      description:
        'View PDFs and annotate them with ink, highlights and notes.',
    },
  },
];

export const componentGroups: ComponentGroup[] = [
  {
    id: 'actions',
    title: 'Actions',
    routes: [
      {
        path: 'button',
        loadComponent: () =>
          import('./documentation/components/button-docs').then(
            m => m.ButtonDocs
          ),
        title: 'Button',
        data: {
          description: 'Style buttons with various variants and sizes.',
        },
      },
      {
        path: 'menu',
        loadComponent: () =>
          import('./documentation/components/menu-docs').then(m => m.MenuDocs),
        title: 'Menu',
        data: {
          description:
            'Popup list of actions with submenus, built on Angular Aria.',
        },
      },
      {
        path: 'appearance-menu',
        loadComponent: () =>
          import('./documentation/components/appearance-menu-docs').then(
            m => m.AppearanceMenuDocs
          ),
        title: 'Appearance Menu',
        data: {
          description:
            'Switch the theme, color scheme, radius and density from the top bar.',
        },
      },
    ],
  },
  {
    id: 'data-display',
    title: 'Data Display',
    routes: [
      {
        path: 'attribute-list',
        loadComponent: () =>
          import('./documentation/components/attribute-list-docs').then(
            m => m.AttributeListDocs
          ),
        title: 'Attribute List',
        data: {
          description:
            'Show the properties of a record as label and value rows.',
        },
      },
      {
        path: 'avatar',
        loadComponent: () =>
          import('./documentation/components/avatar-docs').then(
            m => m.AvatarDocs
          ),
        title: 'Avatar',
        data: {
          description:
            'Display user avatars with customizable size, shape, and color.',
        },
      },
      {
        path: 'avatar-group',
        loadComponent: () =>
          import('./documentation/components/avatar-group-docs').then(
            m => m.AvatarGroupDocs
          ),
        title: 'Avatar Group',
        data: {
          description:
            'Display a collection of avatars in a compact, overlapping group.',
        },
      },
      {
        path: 'calendar',
        loadComponent: () =>
          import('./documentation/components/calendar-docs').then(
            m => m.CalendarDocs
          ),
        title: 'Calendar',
        data: {
          description:
            'Month grid with week rows, navigation and content per day.',
        },
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./documentation/components/chat-docs').then(m => m.ChatDocs),
        title: 'Chat',
        data: {
          description:
            'Display a conversation of two or more participants, e.g. with an assistant.',
        },
      },
      {
        path: 'date-time',
        loadComponent: () =>
          import('./documentation/components/date-time-docs').then(
            m => m.DateTimeDocs
          ),
        title: 'Date Time',
        data: {
          description: 'Format dates and times in the active locale.',
        },
      },
      {
        path: 'empty-state',
        loadComponent: () =>
          import('./documentation/components/empty-state-docs').then(
            m => m.EmptyStateDocs
          ),
        title: 'Empty State',
        data: {
          description: 'Display empty states with icon and message.',
        },
      },
      {
        path: 'icon',
        loadComponent: () =>
          import('./documentation/components/icon-docs').then(m => m.IconDocs),
        title: 'Icon',
        data: {
          description: 'Display Material Icons with customizable size.',
        },
      },
      {
        path: 'kbd',
        loadComponent: () =>
          import('./documentation/components/kbd-docs').then(m => m.KbdDocs),
        title: 'Kbd',
        data: {
          description: 'Display keys and keyboard shortcuts.',
        },
      },
      {
        path: 'list',
        loadComponent: () =>
          import('./documentation/components/list-docs').then(m => m.ListDocs),
        title: 'List',
        data: {
          description:
            'Stack items with icons in labelled sections, e.g. a settings menu.',
        },
      },
      {
        path: 'stat',
        loadComponent: () =>
          import('./documentation/components/stat-docs').then(m => m.StatDocs),
        title: 'Stat',
        data: {
          description: 'Display statistics with label and value.',
        },
      },
      {
        path: 'table',
        loadComponent: () =>
          import('./documentation/components/table-docs').then(
            m => m.TableDocs
          ),
        title: 'Table',
        data: {
          description:
            'Data table with sorting, paging, selection and expandable rows, or a styled CDK table.',
        },
      },
      {
        path: 'table-store',
        loadComponent: () =>
          import('./documentation/components/table-store-docs').then(
            m => m.TableStoreDocs
          ),
        title: 'Table Store',
        data: {
          description:
            'Filters, page, sort and the columns users choose for a data table.',
        },
      },
      {
        path: 'tag',
        loadComponent: () =>
          import('./documentation/components/tag-docs').then(m => m.TagDocs),
        title: 'Tag',
        data: {
          description:
            'Display tags, categories and statuses as pills that can be clicked or removed.',
        },
      },
    ],
  },
  {
    id: 'navigation',
    title: 'Navigation',
    routes: [
      {
        path: 'breadcrumb',
        loadComponent: () =>
          import('./documentation/components/breadcrumb-docs').then(
            m => m.BreadcrumbDocs
          ),
        title: 'Breadcrumb',
        data: {
          description:
            'Show the path to the current page, built from the routes.',
        },
      },
      {
        path: 'command-bar',
        loadComponent: () =>
          import('./documentation/components/command-bar-docs').then(
            m => m.CommandBarDocs
          ),
        title: 'Command Bar',
        data: {
          description:
            'Search pages and actions in a dialog, opened with ⌘K or Ctrl+K.',
        },
      },
      {
        path: 'nav-menu',
        loadComponent: () =>
          import('./documentation/components/nav-menu-docs').then(
            m => m.NavMenuDocs
          ),
        title: 'Nav Menu',
        data: {
          description:
            'Side navigation tree with groups and dividers that highlights the current page.',
        },
      },
      {
        path: 'paginator',
        loadComponent: () =>
          import('./documentation/components/paginator-docs').then(
            m => m.PaginatorDocs
          ),
        title: 'Paginator',
        data: {
          description: 'Navigate through paginated content.',
        },
      },
      {
        path: 'sidebar',
        loadComponent: () =>
          import('./documentation/components/sidebar-docs').then(
            m => m.SidebarDocs
          ),
        title: 'Sidebar',
        data: {
          description:
            'Collapsible navigation panel that docks or opens off-canvas.',
        },
      },
      {
        path: 'skip-links',
        loadComponent: () =>
          import('./documentation/components/skip-links-docs').then(
            m => m.SkipLinksDocs
          ),
        title: 'Skip Links',
        data: {
          description: 'Keyboard links to bypass repeated page regions.',
        },
      },
      {
        path: 'tabs',
        loadComponent: () =>
          import('./documentation/components/tabs-docs').then(m => m.TabsDocs),
        title: 'Tabs',
        data: {
          description: 'Create tabbed interfaces for content navigation.',
        },
      },
    ],
  },
  {
    id: 'feedback',
    title: 'Feedback',
    routes: [
      {
        path: 'confirmation-dialog',
        loadComponent: () =>
          import('./documentation/components/confirmation-dialog-docs').then(
            m => m.ConfirmationDialogDocs
          ),
        title: 'Confirmation Dialog',
        data: {
          description: 'Display confirmation dialogs to the user.',
        },
      },
      {
        path: 'error-view',
        loadComponent: () =>
          import('./documentation/components/error-view-docs').then(
            m => m.ErrorViewDocs
          ),
        title: 'Error View',
        data: {
          description:
            'Error page that lists the last errors with their stack traces.',
        },
      },
      {
        path: 'notification',
        loadComponent: () =>
          import('./documentation/components/notification-docs').then(
            m => m.NotificationDocs
          ),
        title: 'Notification',
        data: {
          description: 'Display notifications and alerts to users.',
        },
      },
      {
        path: 'progress',
        loadComponent: () =>
          import('./documentation/components/progress-docs').then(
            m => m.ProgressDocs
          ),
        title: 'Progress',
        data: {
          description: 'Display progress with a customizable bar.',
        },
      },
      {
        path: 'skeleton',
        loadComponent: () =>
          import('./documentation/components/skeleton-docs').then(
            m => m.SkeletonDocs
          ),
        title: 'Skeleton',
        data: {
          description:
            'Placeholders in the shape of the content while it loads.',
        },
      },
      {
        path: 'view-container',
        loadComponent: () =>
          import('./documentation/components/view-container-docs').then(
            m => m.ViewContainerDocs
          ),
        title: 'View Container',
        data: {
          description:
            'Render the loading, error, empty or data template for a view state.',
        },
      },
      {
        path: 'toast',
        loadComponent: () =>
          import('./documentation/components/toast-docs').then(
            m => m.ToastDocs
          ),
        title: 'Toast',
        data: {
          description: 'Show temporary toast notifications to the user.',
        },
      },
      {
        path: 'tooltip',
        loadComponent: () =>
          import('./documentation/components/tooltip-docs').then(
            m => m.TooltipDocs
          ),
        title: 'Tooltip',
        data: {
          description:
            'Show a short label when hovering or focusing an element.',
        },
      },
    ],
  },
  {
    id: 'data-input',
    title: 'Data Input',
    routes: [
      {
        path: 'audio',
        loadComponent: () =>
          import('./documentation/components/audio-docs').then(
            m => m.AudioDocs
          ),
        title: 'Audio',
        data: {
          description: 'Record audio with markers and play it back.',
        },
      },
      {
        path: 'checkbox',
        loadComponent: () =>
          import('./documentation/components/checkbox-docs').then(
            m => m.CheckboxDocs
          ),
        title: 'Checkbox',
        data: {
          description: 'Styled checkbox component for forms.',
        },
      },
      {
        path: 'collection-select',
        loadComponent: () =>
          import('./documentation/components/collection-select-docs').then(
            m => m.CollectionSelectDocs
          ),
        title: 'Collection Select',
        data: {
          description:
            'Select from a large backend collection, loaded page by page and searched on the server.',
        },
      },
      {
        path: 'date-picker',
        loadComponent: () =>
          import('./documentation/components/date-picker-docs').then(
            m => m.DatePickerDocs
          ),
        title: 'Date Picker',
        data: {
          description:
            'Pick dates, months, years and ranges with the keyboard or mouse.',
        },
      },
      {
        path: 'file-upload',
        loadComponent: () =>
          import('./documentation/components/file-upload-docs').then(
            m => m.FileUploadDocs
          ),
        title: 'File Upload',
        data: {
          description: 'Upload files with drag and drop support.',
        },
      },
      {
        path: 'filter-bar',
        loadComponent: () =>
          import('./documentation/components/filter-bar-docs').then(
            m => m.FilterBarDocs
          ),
        title: 'Filter Bar',
        data: {
          description:
            'Filter a page with chips defined as data and kept in the URL.',
        },
      },
      {
        path: 'form-field',
        loadComponent: () =>
          import('./documentation/components/form-field-docs').then(
            m => m.FormFieldDocs
          ),
        title: 'Form Field',
        data: {
          description: 'Wrapper for form inputs with labels and validation.',
        },
      },
      {
        path: 'input',
        loadComponent: () =>
          import('./documentation/components/input-docs').then(
            m => m.InputDocs
          ),
        title: 'Input',
        data: {
          description: 'Styled text input component for forms.',
        },
      },
      {
        path: 'interactive-datepicker',
        loadComponent: () =>
          import('./documentation/components/interactive-datepicker-docs').then(
            m => m.InteractiveDatepickerDocs
          ),
        title: 'Interactive Datepicker',
        data: {
          description: 'Select dates with an interactive calendar picker.',
        },
      },
      {
        path: 'interactive-input',
        loadComponent: () =>
          import('./documentation/components/interactive-input-docs').then(
            m => m.InteractiveInputDocs
          ),
        title: 'Interactive Input',
        data: {
          description: 'Show a value as text and edit it in place on click.',
        },
      },
      {
        path: 'radio-group',
        loadComponent: () =>
          import('./documentation/components/radio-group-docs').then(
            m => m.RadioGroupDocs
          ),
        title: 'Radio Group',
        data: {
          description: 'Group of radio buttons for single selection.',
        },
      },
      {
        path: 'select',
        loadComponent: () =>
          import('./documentation/components/select-docs').then(
            m => m.SelectDocs
          ),
        title: 'Select',
        data: {
          description:
            'Searchable single and multi select built on Angular Aria.',
        },
      },
      {
        path: 'select-button',
        loadComponent: () =>
          import('./documentation/components/select-button-docs').then(
            m => m.SelectButtonDocs
          ),
        title: 'Select Button',
        data: {
          description: 'Segmented control to pick one of a few options.',
        },
      },
      {
        path: 'switch',
        loadComponent: () =>
          import('./documentation/components/switch-docs').then(
            m => m.SwitchDocs
          ),
        title: 'Switch',
        data: {
          description: 'Toggle switch for boolean inputs.',
        },
      },
      {
        path: 'tag-input',
        loadComponent: () =>
          import('./documentation/components/tag-input-docs').then(
            m => m.TagInputDocs
          ),
        title: 'Tag Input',
        data: {
          description: 'Edit a list of tags with suggestions.',
        },
      },
      {
        path: 'textarea',
        loadComponent: () =>
          import('./documentation/components/textarea-docs').then(
            m => m.TextareaDocs
          ),
        title: 'Textarea',
        data: {
          description: 'Multi-line text input component.',
        },
      },
    ],
  },
  {
    id: 'layout',
    title: 'Layout',
    routes: [
      {
        path: 'card',
        loadComponent: () =>
          import('./documentation/components/card-docs').then(m => m.CardDocs),
        title: 'Card',
        data: {
          description: 'Display content within a styled container.',
        },
      },
      {
        path: 'dialog',
        loadComponent: () =>
          import('./documentation/components/dialog-docs').then(
            m => m.DialogDocs
          ),
        title: 'Dialog',
        data: {
          description: 'Display modal dialogs to the user.',
        },
      },
      {
        path: 'divider',
        loadComponent: () =>
          import('./documentation/components/divider-docs').then(
            m => m.DividerDocs
          ),
        title: 'Divider',
        data: {
          description: 'Visual separator for content sections.',
        },
      },
      {
        path: 'feature-shell-container',
        loadComponent: () =>
          import('./documentation/components/feature-shell-container-docs').then(
            m => m.FeatureShellContainerDocs
          ),
        title: 'Feature Shell Container',
        data: {
          description:
            'Layout of a feature with heading, breadcrumb, actions, menu bar and sidebar slots.',
        },
      },
      {
        path: 'heading',
        loadComponent: () =>
          import('./documentation/components/heading-docs').then(
            m => m.HeadingDocs
          ),
        title: 'Heading',
        data: {
          description: 'Page header with title, actions and a menu bar.',
        },
      },
      {
        path: 'popover',
        loadComponent: () =>
          import('./documentation/components/popover-docs').then(
            m => m.PopoverDocs
          ),
        title: 'Popover',
        data: {
          description: 'Display content in a floating popover.',
        },
      },
      {
        path: 'side-panel',
        loadComponent: () =>
          import('./documentation/components/side-panel-docs').then(
            m => m.SidePanelDocs
          ),
        title: 'Side Panel',
        data: {
          description: 'Slide-in panel for displaying content.',
        },
      },
    ],
  },
];

export const componentRoutes: DataRoutes = componentGroups.flatMap(
  group => group.routes
);

export const chartRoutes: DataRoutes = [
  {
    path: 'bar-chart',
    loadComponent: () =>
      import('./documentation/charts/bar-chart-docs').then(m => m.BarChartDocs),
    title: 'Bar Chart',
    data: {
      description: 'Compare stacked values per category in a bar chart.',
    },
  },
  {
    path: 'donut-chart',
    loadComponent: () =>
      import('./documentation/charts/donut-chart-docs').then(
        m => m.DonutChartDocs
      ),
    title: 'Donut Chart',
    data: {
      description: 'Display data in a donut chart visualization.',
    },
  },
  {
    path: 'line-chart',
    loadComponent: () =>
      import('./documentation/charts/line-chart-docs').then(
        m => m.LineChartDocs
      ),
    title: 'Line Chart',
    data: {
      description: 'Display data trends in a line chart.',
    },
  },
  {
    path: 'pie-chart',
    loadComponent: () =>
      import('./documentation/charts/pie-chart-docs').then(m => m.PieChartDocs),
    title: 'Pie Chart',
    data: {
      description: 'Display the shares of a whole in a pie chart.',
    },
  },
];

export const generalRoutes: DataRoutes = [
  {
    path: 'getting-started',
    loadComponent: () =>
      import('./documentation/getting-started').then(m => m.GettingStarted),
    title: 'Getting Started',
  },
  {
    path: 'components',
    loadComponent: () =>
      import('./documentation/components-overview').then(
        m => m.ComponentsOverview
      ),
    title: 'Components Overview',
  },
  {
    path: 'charts',
    loadComponent: () =>
      import('./documentation/charts-overview').then(m => m.ChartsOverview),
    title: 'Charts Overview',
  },
  {
    path: 'theming',
    loadComponent: () =>
      import('./documentation/theming-docs').then(m => m.ThemingDocs),
    title: 'Theming',
  },
  {
    path: 'typography',
    loadComponent: () =>
      import('./documentation/typography-docs').then(m => m.TypographyDocs),
    title: 'Typography',
    data: {
      description:
        'Style text with Tailwind sizes, weights and the theme color tokens.',
    },
  },
  {
    path: 'colors',
    loadComponent: () =>
      import('./documentation/colors-docs').then(m => m.ColorsDocs),
    title: 'Colors',
    data: {
      description:
        'Compare the colors of the built-in themes in light and dark mode.',
    },
  },
  {
    path: 'utilities',
    loadComponent: () =>
      import('./documentation/utilities-docs').then(m => m.UtilitiesDocs),
    title: 'Utilities',
    data: {
      description:
        'Directives, pipes and helpers: autofocus, click outside, debounce click, hotkeys, repeat, resize observer, truncate, markdown and history.',
    },
  },
  {
    path: 'api',
    loadComponent: () =>
      import('./documentation/api-reference').then(m => m.ApiReference),
    title: 'API Reference',
  },
  {
    path: 'guides',
    loadComponent: () => import('./documentation/guides').then(m => m.Guides),
    title: 'Guides',
  },
  {
    path: 'changelog',
    loadComponent: () =>
      import('./documentation/changelog').then(m => m.Changelog),
    title: 'Changelog',
  },
  {
    path: 'contributing',
    loadComponent: () =>
      import('./documentation/contributing').then(m => m.Contributing),
    title: 'Contributing',
  },
];

export const routes = [
  {
    path: '',
    loadComponent: () =>
      import('./documentation-shell').then(m => m.DocumentationShell),
    title: 'Documentation',
    children: [
      ...generalRoutes,
      ...proRoutes,
      ...componentRoutes,
      ...chartRoutes,
    ],
  },
] as DataRoutes;
