import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { cva } from '../core';
import { FormFieldControl } from '../form-field/form-field-control';
import { Tag } from '../tag';

let nextId = 0;

/** Turns typed text into a tag; `null` drops it. */
export type TagNormalizer = (text: string) => string | null;

const trimTag: TagNormalizer = text => text.trim() || null;

export const tagInputVariants = cva(
  'vx-tag-input flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border px-2 py-1 shadow-xs transition-[color,box-shadow]',
  {
    variants: {
      state: {
        enabled:
          'border-border focus-within:border-ring focus-within:ring-ring/50 cursor-text focus-within:ring-[3px]',
        invalid:
          'border-destructive focus-within:ring-destructive/20 dark:focus-within:ring-destructive/40 cursor-text focus-within:ring-[3px]',
        disabled: 'border-border cursor-not-allowed opacity-50',
      },
    },
    defaultVariants: {
      state: 'enabled',
    },
  }
);

/**
 * Edits a list of tags as removable `vx-tag`s. Type and press Enter or a
 * separator (comma by default) to add a tag, Backspace in the empty field
 * removes the last one; `suggestions` are offered while typing.
 *
 * Implements `FormValueControl<string[]>`, so it can be bound with
 * `[formField]`, also inside `vx-form-field`.
 *
 * @example
 * ```html
 * <vx-tag-input id="skills" [formField]="form.skills" />
 * <vx-tag-input prefix="#" [separators]="[',', ' ']" [(value)]="tags" />
 * ```
 */
@Component({
  selector: 'vx-tag-input',
  imports: [Tag, TranslocoPipe],
  template: `
    @for (tag of value(); track tag) {
      <vx-tag
        [removable]="interactive()"
        [removeLabel]="'tagInput.remove' | transloco: { tag }"
        (removed)="remove(tag)"
      >
        {{ prefix() }}{{ tag }}
      </vx-tag>
    }
    <input
      #textInput
      class="placeholder:text-muted-foreground min-w-24 grow bg-transparent py-0.5 text-sm outline-none disabled:cursor-not-allowed"
      data-test="input"
      [attr.aria-describedby]="ariaDescribedby()"
      [attr.aria-invalid]="errorState() || null"
      [attr.aria-label]="ariaLabel() ?? ('tagInput.add' | transloco)"
      [attr.aria-labelledby]="ariaLabelledby()"
      [attr.aria-required]="required() || null"
      [attr.id]="id()"
      [attr.list]="available().length ? listId : null"
      [disabled]="disabled()"
      [placeholder]="
        value().length ? '' : (placeholder() ?? ('tagInput.add' | transloco))
      "
      [readOnly]="readonly()"
      [value]="draft()"
      (blur)="onBlur()"
      (input)="onInput($event)"
      (keydown)="onKeydown($event)"
    />
    <datalist [id]="listId">
      @for (tag of available(); track tag) {
        <option [value]="tag"></option>
      }
    </datalist>
  `,
  providers: [{ provide: FormFieldControl, useExisting: TagInput }],
  host: {
    '[class]': 'computedClass()',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
    '(click)': 'onHostClick($event)',
  },
})
export class TagInput
  extends FormFieldControl
  implements FormValueControl<string[]>
{
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly textInput =
    viewChild.required<ElementRef<HTMLInputElement>>('textInput');

  /** The tags; with `[formField]` the field value. */
  readonly value = model<string[]>([]);
  /** Known tags offered while typing; the added ones are left out. */
  readonly suggestions = input<string[]>([]);
  /** Characters that add the typed tag, besides Enter. */
  readonly separators = input<string[]>([',']);
  /** Turns the typed text into a tag, e.g. lower case; trims by default. */
  readonly normalize = input<TagNormalizer>(trimTag);
  /** Shown before each tag, e.g. `#`. */
  readonly prefix = input('');
  /** "Add tag…" by default. */
  readonly placeholder = input<string>();
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Focusable, but the tags can't be changed; set by `[formField]`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Announces the field as required; set by `[formField]`. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The id of the text field, for a label. */
  readonly id = input<string>();
  readonly ariaLabel = input<string>();
  readonly ariaLabelledby = input<string>();
  readonly ariaDescribedby = input<string>();

  /** Emits when the text field loses focus; marks the field as touched. */
  readonly touch = output<void>();

  protected readonly listId = `vx-tag-input-suggestions-${nextId++}`;
  protected readonly draft = signal('');

  protected readonly interactive = computed(
    () => !this.disabled() && !this.readonly()
  );
  protected readonly available = computed(() => {
    const current = new Set(this.value());
    return this.suggestions().filter(tag => !current.has(tag));
  });
  protected readonly computedClass = computed(() =>
    tagInputVariants({
      state: this.disabled()
        ? 'disabled'
        : this.errorState()
          ? 'invalid'
          : 'enabled',
    })
  );

  /** Adds the typed tag, if any, e.g. before submitting. */
  commit(): void {
    const tag = this.normalize()(this.draft());
    this.draft.set('');
    this.textInput().nativeElement.value = '';
    if (tag && this.interactive() && !this.value().includes(tag)) {
      this.value.update(tags => [...tags, tag]);
    }
  }

  /** Focuses the text field, e.g. for `focusFirstInvalidField`. */
  focus(options?: FocusOptions): void {
    this.textInput().nativeElement.focus(options);
  }

  protected remove(tag: string): void {
    if (this.interactive()) {
      this.value.update(tags => tags.filter(item => item !== tag));
      this.focus();
    }
  }

  protected onInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value;
    this.draft.set(text);
    // a picked suggestion replaces the text; add it right away
    const picked =
      !(event instanceof InputEvent) ||
      event.inputType === 'insertReplacementText';
    if (picked) {
      this.commit();
    } else if (this.separators().some(separator => text.endsWith(separator))) {
      this.draft.set(text.slice(0, -1));
      this.commit();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      // Enter would submit the form otherwise
      event.preventDefault();
      this.commit();
    } else if (
      event.key === 'Backspace' &&
      !this.draft() &&
      this.interactive()
    ) {
      this.value.update(tags => tags.slice(0, -1));
    }
  }

  protected onBlur(): void {
    this.commit();
    this.touch.emit();
  }

  /** Clicks on the field around the tags focus the text field. */
  protected onHostClick(event: MouseEvent): void {
    if (event.target === this.element) {
      this.focus();
    }
  }
}
