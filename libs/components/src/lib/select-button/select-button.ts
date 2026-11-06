import {
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  ElementRef,
  inject,
  input,
  model,
  output,
  viewChildren,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { CONTROL_MIN_HEIGHTS, ControlSize, cva } from '../core';
import { textDirection } from '../date-picker/date-picker-field';
import { FormFieldControl } from '../form-field/form-field-control';
import { Icon } from '../icon/icon';
import {
  defaultSelectCompare,
  isObject,
  readProperty,
  SelectCompareFn,
} from '../select/select-utils';

export const selectButtonVariants = cva(
  'vx-select-button aria-invalid:ring-destructive/40 inline-flex max-w-full items-stretch gap-0.5 rounded-(--select-button-radius) bg-(--select-button-background) p-(--select-button-padding) aria-invalid:ring-2',
  {
    variants: {
      size: {
        sm: CONTROL_MIN_HEIGHTS.sm,
        default: CONTROL_MIN_HEIGHTS.default,
        lg: CONTROL_MIN_HEIGHTS.lg,
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

export const selectButtonOptionVariants = cva(
  'text-muted-foreground hover:text-foreground aria-checked:text-foreground focus-visible:ring-ring/50 aria-disabled:hover:text-muted-foreground inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-(--select-button-option-radius) font-medium whitespace-nowrap transition-[color,background-color,box-shadow] outline-none select-none focus-visible:ring-[3px] aria-checked:bg-(--select-button-checked-background) aria-checked:shadow-(--select-button-checked-shadow) aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'px-2.5 text-sm',
        default: 'px-3 text-sm',
        lg: 'px-4 text-sm',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  }
);

/**
 * An option of a `vx-select-button`, for options with custom content. Give an
 * icon-only option an `aria-label`.
 *
 * @example
 * <vx-select-button-option value="grid" icon="grid_view" aria-label="Grid" />
 */
@Component({
  selector: 'vx-select-button-option',
  imports: [Icon],
  template: `
    @if (icon()) {
      <vx-icon size="s">{{ icon() }}</vx-icon>
    }
    <ng-content />
  `,
  host: {
    '[attr.role]': 'group.multiple() ? "checkbox" : "radio"',
    '[attr.aria-checked]': 'checked()',
    '[attr.aria-disabled]': 'inactive() || null',
    '[attr.tabindex]': 'tabIndex()',
    '[class]': 'computedClass()',
    '(click)': 'group.select(this)',
  },
})
export class SelectButtonOption {
  // not required: the group reads the values of all options while the inputs
  // of the later ones are not set yet
  readonly value = input<unknown>();
  readonly icon = input<string | null>();
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly element: HTMLElement = inject(ElementRef).nativeElement;
  protected readonly group = inject(SelectButton);

  readonly checked = computed(() => this.group.isSelected(this.value()));
  /** Can't be focused or selected. */
  readonly inactive = computed(() => this.disabled() || this.group.disabled());

  /** Only one option is in the tab order (roving focus). */
  protected readonly tabIndex = computed(() =>
    this.group.tabStop() === this ? 0 : -1
  );

  protected readonly computedClass = computed(() =>
    selectButtonOptionVariants({ size: this.group.size() })
  );
}

/**
 * A segmented control to pick one of a few options, or with `multiple` any
 * number of them. Pass the options as `items`, or project
 * `vx-select-button-option`s for custom content. Label it with `aria-label` or
 * `aria-labelledby`.
 *
 * It is a radio group: the arrow keys move the selection, and Tab moves focus
 * past the group. With `multiple`, it is a group of checkboxes: the value is an
 * array in the order of the options, the arrow keys move the focus and Space
 * or Enter toggles the focused option.
 *
 * @example
 * <vx-select-button aria-label="View" [items]="views" [(value)]="view" />
 *
 * <vx-select-button aria-label="Days" multiple [items]="days" [(value)]="selectedDays" />
 *
 * <vx-select-button aria-label="Destination" [(value)]="destination">
 *   <vx-select-button-option value="inbox" icon="inbox">Inbox</vx-select-button-option>
 *   <vx-select-button-option value="scratch">Scratch</vx-select-button-option>
 * </vx-select-button>
 */
@Component({
  selector: 'vx-select-button',
  imports: [SelectButtonOption],
  template: `
    @for (item of items(); track $index) {
      <vx-select-button-option
        [attr.aria-label]="iconOnly() ? labelOf(item) : null"
        [attr.title]="iconOnly() ? labelOf(item) : null"
        [disabled]="disabledOf(item)"
        [icon]="iconOf(item)"
        [value]="keyOf(item)"
      >
        @if (!iconOnly()) {
          {{ labelOf(item) }}
        }
      </vx-select-button-option>
    }
    <ng-content />
  `,
  providers: [{ provide: FormFieldControl, useExisting: SelectButton }],
  host: {
    '[attr.role]': 'multiple() ? "group" : "radiogroup"',
    '[attr.aria-disabled]': 'disabled() || null',
    '[attr.aria-readonly]': 'readonly() || null',
    '[attr.aria-required]': 'required() || null',
    '[attr.aria-invalid]': 'errorState() || null',
    '[class]': 'computedClass()',
    '(keydown)': 'onKeydown($event)',
    '(focusout)': 'onFocusout($event)',
  },
})
export class SelectButton<T>
  extends FormFieldControl
  implements FormValueControl<T | null>
{
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  /** The options, e.g. strings or objects with a label and a value. */
  readonly items = input<unknown[]>([]);
  readonly bindLabel = input('');
  /** Property of an item to use as value; the item itself if empty. */
  readonly bindValue = input('');
  readonly bindIcon = input('');
  readonly bindDisabled = input('');
  readonly compareWith = input<SelectCompareFn>(defaultSelectCompare);
  /** Shows only the icons of the `items`; their labels become tooltips. */
  readonly iconOnly = input(false, { transform: booleanAttribute });
  /**
   * Lets any number of options be selected; the value is then an array of the
   * selected values, e.g. `vx-select-button<string[]>`.
   */
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly size = input<ControlSize>('default');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Announces the group as required; set by `[formField]`. */
  readonly required = input(false, { transform: booleanAttribute });

  readonly value = model<T | null>(null);

  readonly touch = output<void>();

  private readonly itemOptions = viewChildren(SelectButtonOption);
  private readonly projectedOptions = contentChildren(SelectButtonOption);

  /** All options in their visual order: the `items` come first. */
  readonly options = computed(() => [
    ...this.itemOptions(),
    ...this.projectedOptions(),
  ]);

  /** The option that is reached with Tab: the selected one, else the first. */
  readonly tabStop = computed(() => {
    const options = this.options().filter(option => !option.inactive());
    return options.find(option => option.checked()) ?? options[0];
  });

  protected readonly computedClass = computed(() =>
    selectButtonVariants({ size: this.size() })
  );

  isSelected(value: unknown): boolean {
    if (this.multiple()) {
      return this.selectedValues().some(selected =>
        this.compareWith()(value, selected)
      );
    }
    return this.compareWith()(value, this.value());
  }

  /** Selects the option; with `multiple`, toggles it instead. */
  select(option: SelectButtonOption) {
    if (option.inactive() || this.readonly()) {
      return;
    }
    if (this.multiple()) {
      const checked = option.checked();
      // keep the order of the options, e.g. of weekdays
      const values = this.options()
        .filter(candidate =>
          candidate === option ? !checked : candidate.checked()
        )
        .map(candidate => candidate.value());
      this.value.set(values as T);
      return;
    }
    if (option.checked()) {
      return;
    }
    this.value.set(option.value() as T);
  }

  /** Focuses the selected option, or the first one. Used by signal forms. */
  focus(options?: FocusOptions) {
    this.tabStop()?.element.focus(options);
  }

  labelOf(item: unknown): string {
    const label = readProperty(item, this.bindLabel());
    if (label !== undefined && label !== null && !isObject(label)) {
      return String(label);
    }
    if (isObject(item) && !this.bindLabel()) {
      return String(item['name'] ?? item['label'] ?? '');
    }
    return item === null || item === undefined ? '' : String(item);
  }

  keyOf(item: unknown): unknown {
    return readProperty(item, this.bindValue());
  }

  protected iconOf(item: unknown): string | null {
    const icon = this.bindIcon() ? readProperty(item, this.bindIcon()) : null;
    return typeof icon === 'string' ? icon : null;
  }

  protected disabledOf(item: unknown): boolean {
    return (
      !!this.bindDisabled() && readProperty(item, this.bindDisabled()) === true
    );
  }

  private selectedValues(): unknown[] {
    const value = this.value();
    return Array.isArray(value) ? value : [];
  }

  protected onKeydown(event: KeyboardEvent) {
    const options = this.options().filter(option => !option.inactive());
    const index = options.findIndex(option =>
      option.element.contains(event.target as Node)
    );
    if (index < 0) {
      return;
    }

    let target: SelectButtonOption;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight': {
        // the arrows follow the visual order, which is mirrored right to left
        const forward = event.key === 'ArrowRight' ? 1 : -1;
        const step = textDirection(this.element) === 'rtl' ? -forward : forward;
        target = options[(index + step + options.length) % options.length];
        break;
      }
      case 'ArrowUp':
        target = options[(index - 1 + options.length) % options.length];
        break;
      case 'ArrowDown':
        target = options[(index + 1) % options.length];
        break;
      case 'Home':
        target = options[0];
        break;
      case 'End':
        target = options[options.length - 1];
        break;
      case ' ':
      case 'Enter':
        target = options[index];
        break;
      default:
        return;
    }
    event.preventDefault();
    target.element.focus();
    // with multiple options, only Space and Enter change the selection
    if (!this.multiple() || event.key === ' ' || event.key === 'Enter') {
      this.select(target);
    }
  }

  protected onFocusout(event: FocusEvent) {
    if (!this.element.contains(event.relatedTarget as Node | null)) {
      this.touch.emit();
    }
  }
}
