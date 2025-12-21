# Interactive Datepicker Component

A reusable Angular component that displays a formatted date and opens a Material datepicker when clicked.

## Features

- **Click-to-edit**: Click on the displayed date to open a datepicker
- **Flexible input**: Accepts `Date`, `string`, or `number` date values
- **Customizable format**: Use any Angular DatePipe format string
- **Placeholder support**: Shows custom placeholder when date is null/undefined
- **Accessible**: WCAG AA compliant with proper ARIA labels and keyboard support
- **Type-safe**: Full TypeScript support

## Installation

The component is part of the `@eam-js/components` library and is already available in the project.

## Usage

### Basic Example

```typescript
import { Component, signal } from '@angular/core';
import { InteractiveDatepickerComponent } from '@eam-js/components/interactive-datepicker';

@Component({
  selector: 'my-component',
  imports: [InteractiveDatepickerComponent],
  template: ` <eamx-interactive-datepicker [date]="myDate()" (dateChange)="onDateChange($event)" /> `,
})
export class MyComponent {
  myDate = signal<Date | null>(new Date());

  onDateChange(newDate: Date | null) {
    this.myDate.set(newDate);
  }
}
```

### Custom Format

```typescript
<eamx-interactive-datepicker
  [date]="myDate()"
  [format]="'MMMM d, yyyy'"
  (dateChange)="onDateChange($event)"
/>
```

### With Placeholder

```typescript
<eamx-interactive-datepicker
  [date]="null"
  [placeholder]="'Click to select a date'"
  (dateChange)="onDateChange($event)"
/>
```

### In a Form (Project Issues Example)

```typescript
import { Component, signal } from '@angular/core';
import { InteractiveDatepickerComponent } from '@eam-js/components/interactive-datepicker';

@Component({
  selector: 'issue-dates',
  imports: [InteractiveDatepickerComponent],
  template: `
    <div class="flex flex-col gap-4">
      <div>
        <label class="mb-1 block text-sm font-medium">Start Date</label>
        <eamx-interactive-datepicker [date]="startDate()" (dateChange)="updateStartDate($event)" />
      </div>
      <div>
        <label class="mb-1 block text-sm font-medium">Due Date</label>
        <eamx-interactive-datepicker [date]="dueDate()" (dateChange)="updateDueDate($event)" />
      </div>
    </div>
  `,
})
export class IssueDatesComponent {
  startDate = signal<Date | null>(null);
  dueDate = signal<Date | null>(null);

  updateStartDate(date: Date | null) {
    this.startDate.set(date);
    // Optionally update backend via API
  }

  updateDueDate(date: Date | null) {
    this.dueDate.set(date);
    // Optionally update backend via API
  }
}
```

## API

### Inputs

| Input         | Type                                            | Default         | Description                                  |
| ------------- | ----------------------------------------------- | --------------- | -------------------------------------------- |
| `date`        | `Date \| string \| number \| null \| undefined` | `undefined`     | The date value to display                    |
| `format`      | `string`                                        | `'yyyy-MM-dd'`  | Date format string (Angular DatePipe format) |
| `placeholder` | `string`                                        | `'Select date'` | Placeholder text when date is null/undefined |

### Outputs

| Output       | Type                         | Description                                      |
| ------------ | ---------------------------- | ------------------------------------------------ |
| `dateChange` | `EventEmitter<Date \| null>` | Emitted when the date changes via the datepicker |

### Common Format Strings

- `'yyyy-MM-dd'` - 2024-12-21
- `'MM/dd/yyyy'` - 12/21/2024
- `'dd.MM.yyyy'` - 21.12.2024
- `'MMMM d, yyyy'` - December 21, 2024
- `'yyyy-MM-dd HH:mm'` - 2024-12-21 14:30
- `'short'` - 12/21/24, 2:30 PM
- `'medium'` - Dec 21, 2024, 2:30:00 PM
- `'long'` - December 21, 2024 at 2:30:00 PM GMT+0
- `'full'` - Saturday, December 21, 2024 at 2:30:00 PM GMT+00:00

See [Angular DatePipe documentation](https://angular.dev/api/common/DatePipe) for all available formats.

## Accessibility

The component is fully accessible and follows WCAG AA guidelines:

- **Keyboard navigation**: Fully accessible via keyboard
- **ARIA labels**: Button has descriptive `aria-label` with current date
- **Focus indicators**: Clear focus ring for keyboard users
- **Screen reader support**: Properly announces date and changes

## Technical Details

- **Change Detection**: OnPush strategy for optimal performance
- **State Management**: Uses Angular signals for reactive updates
- **Cleanup**: Proper subscription cleanup with `takeUntilDestroyed`
- **Date Validation**: Handles invalid date inputs gracefully
- **Material Integration**: Uses Angular Material datepicker with date-fns adapter

## Browser Support

Same as Angular Material and the main application.

## Contributing

This component follows the project's Angular best practices:

- Standalone component (no NgModule)
- Uses `input()` and `output()` functions
- OnPush change detection
- Signal-based state management
- Proper TypeScript typing

## License

MIT - Same as the eam-js project
