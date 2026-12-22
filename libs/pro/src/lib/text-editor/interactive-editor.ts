import {
  booleanAttribute,
  Component,
  input,
  linkedSignal,
  output,
  signal,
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
      <form
        (keydown.control.enter)="onSave($event)"
        (keydown.escape)="onCancel()"
        (submit)="onSave($event)"
      >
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
})
export class VpInteractiveEditor {
  readonly content = input<string>('');
  readonly height = input<string>('200px');

  /** Shows the content without the possibility to edit it. */
  readonly readonly = input(false, { transform: booleanAttribute });

  readonly edited = output<string>();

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

  onCancel() {
    this.isEditing.set(false);
  }
}
