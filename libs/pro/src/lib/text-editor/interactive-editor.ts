import {
  booleanAttribute,
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { VpEditorView } from './editor-view';
import { VpTextEditor } from './text-editor';

@Component({
  selector: 'vp-interactive-editor',
  imports: [FormField, Button, VpEditorView, VpTextEditor],
  template: `
    @if (isEditing()) {
      <form (keydown.control.enter)="onSave($event)" (submit)="onSave($event)">
        <vp-text-editor [formField]="form.content" [height]="height()" />
        <span class="text-muted-foreground text-xs"
          >Press Ctrl + Enter for saving</span
        >

        <div class="flex justify-end gap-3">
          <button
            type="button"
            variant="outline"
            vx-button
            (click)="onCancel()"
          >
            Cancel
          </button>
          <button type="submit" vx-button>Save</button>
        </div>
      </form>
    } @else {
      <vp-editor-view
        [class.cursor-pointer]="!readonly()"
        [content]="content()"
        [height]="height()"
        (click)="onEdit()"
      />
    }
  `,
  host: { '(document:keydown.escape)': 'onEscape($event)' },
})
export class VpInteractiveEditor {
  readonly content = input<string>('');
  readonly height = input<string>('200px');

  /** Shows the content without the possibility to edit it. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly edited = output<string>();

  private readonly editor = viewChild(VpTextEditor);

  protected readonly model = linkedSignal({
    source: this.content,
    computation: content => ({
      content,
    }),
  });
  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.content);
  });

  protected readonly isEditing = signal(false);
  // the editor gives `null` for an empty text
  private readonly changed = computed(
    () => (this.model().content || '') !== (this.content() || '')
  );

  /** Whether the editor is open with a text that is not saved. */
  readonly hasUnsavedText = computed(() => this.isEditing() && this.changed());

  /** Moves the focus into the text while the editor is open. */
  focus() {
    this.editor()?.focus();
  }

  onEdit() {
    if (!this.readonly()) {
      this.isEditing.set(true);
    }
  }

  onSave(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const formValue = f().value();

      this.isEditing.set(false);
      this.edited.emit(formValue.content);
    });
  }

  /**
   * Cancels editing, also with the focus outside of the editor. A changed text
   * keeps the editor open, so that the key never discards it. The prevented
   * default tells others to ignore the key in both cases.
   */
  protected onEscape(event: Event) {
    if (!this.isEditing() || event.defaultPrevented) {
      return;
    }
    event.preventDefault();
    if (!this.changed()) {
      this.onCancel();
    }
  }

  /** Closes the editor and discards the typed text. */
  onCancel() {
    this.model.set({ content: this.content() });
    this.isEditing.set(false);
  }
}
