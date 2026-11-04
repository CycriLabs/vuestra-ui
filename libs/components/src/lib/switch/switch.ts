import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { FormCheckboxControl } from '@angular/forms/signals';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';

export const switchVariants = cva(
  'focus-visible:ring-ring focus-visible:ring-offset-background aria-invalid:border-destructive inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-(--switch-radius) border-2 border-transparent transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-readonly:cursor-default',
  {
    variants: {
      checked: {
        true: 'bg-(--switch-checked-background)',
        false: 'bg-(--switch-background)',
      },
    },
    defaultVariants: {
      checked: false,
    },
  }
);

export const switchThumbVariants = cva(
  'pointer-events-none block h-5 w-5 rounded-(--switch-radius) bg-(--switch-thumb-background) shadow-(--switch-thumb-shadow) ring-0 transition-transform',
  {
    variants: {
      checked: {
        true: 'translate-x-5',
        false: 'translate-x-0',
      },
    },
    defaultVariants: {
      checked: false,
    },
  }
);

/**
 * Switch (Toggle) Component
 *
 * A controlled component for boolean input with a modern toggle UI.
 * The parent component controls the state via the `checked` input and
 * responds to `checkedChange` events to update that state.
 *
 * @example
 * ```html
 * <vx-switch
 *   [checked]="isEnabled()"
 *   (checkedChange)="isEnabled.set($event)"
 * />
 * ```
 */
@Component({
  selector: 'vx-switch',
  template: `
    <button
      #switchButton
      role="switch"
      type="button"
      [attr.aria-checked]="checked()"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.aria-invalid]="errorState() || null"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-readonly]="readonly() || null"
      [attr.aria-required]="required() || null"
      [attr.id]="id()"
      [class]="computedSwitchClass()"
      [disabled]="disabled()"
      (blur)="touch.emit()"
      (click)="toggle()"
      (keydown.enter)="onEnterKey($event)"
      (keydown.space)="onSpaceKey($event)"
    >
      <span [class]="computedThumbClass()"></span>
    </button>
    @if (showLabels() && (onLabel() || offLabel())) {
      <label
        class="text-foreground ml-2 text-sm select-none"
        [attr.for]="id()"
        [class.text-muted-foreground]="disabled()"
      >
        {{ checked() ? onLabel() : offLabel() }}
      </label>
    }
  `,
  providers: [{ provide: FormFieldControl, useExisting: Switch }],
  host: {
    class: 'vx-switch inline-flex items-center',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export class Switch extends FormFieldControl implements FormCheckboxControl {
  private readonly switchButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('switchButton');

  /** Whether the switch is disabled. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Focusable, but can't be toggled; set by `[formField]`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Announces the switch as required; set by `[formField]`. */
  readonly required = input(false, { transform: booleanAttribute });
  /** Label to display when checked (requires showLabels=true). */
  readonly onLabel = input<string>('');
  /** Label to display when unchecked (requires showLabels=true). */
  readonly offLabel = input<string>('');
  /** Whether to display on/off labels. */
  readonly showLabels = input(false, { transform: booleanAttribute });
  /** ID of the switch element. */
  readonly id = input<string>();
  /** ARIA label for the switch. */
  readonly ariaLabel = input<string>();
  /** ID of the element that labels this switch. */
  readonly ariaLabelledby = input<string>();
  /** ID of the element that describes this switch. */
  readonly ariaDescribedby = input<string>();

  /** The checked state of the switch. This is a controlled input - the parent manages the state. */
  readonly checked = model(false);

  /** Emits when the switch loses focus; marks the bound field as touched. */
  readonly touch = output<void>();

  protected readonly computedSwitchClass = computed(() =>
    switchVariants({ checked: this.checked() })
  );

  protected readonly computedThumbClass = computed(() =>
    switchThumbVariants({ checked: this.checked() })
  );

  /**
   * Toggles the switch state. Updating the `checked` model emits the new
   * value via the model's implicit `checkedChange` output, which the parent
   * can respond to in the controlled component pattern.
   */
  toggle(): void {
    if (this.disabled() || this.readonly()) {
      return;
    }
    this.checked.set(!this.checked());
  }

  /** Focuses the switch, e.g. for `focusFirstInvalidField`. */
  focus(options?: FocusOptions) {
    this.switchButton().nativeElement.focus(options);
  }

  /** Handles Space key press to toggle the switch. */
  onSpaceKey(event: Event): void {
    event.preventDefault();
    this.toggle();
  }

  /** Handles Enter key press to toggle the switch. */
  onEnterKey(event: Event): void {
    event.preventDefault();
    this.toggle();
  }
}
