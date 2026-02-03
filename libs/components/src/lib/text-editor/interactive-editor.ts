import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Button } from '../button';
import { EditorView } from './editor-view';
import { TextEditor } from './text-editor';

@Component({
  selector: 'eamx-interactive-editor',
  imports: [FormField, Button, EditorView, TextEditor],
  template: `
    @if (isEditing()) {
      <form
        (keydown.control.enter)="onSave($event)"
        (keydown.escape)="onCancel()"
        (submit)="onSave($event)"
      >
        <eamx-text-editor [formField]="form.content" [height]="height()" />
        <span class="eamx-text-muted-xs">Press Ctrl + Enter for saving</span>

        <div class="flex justify-end gap-3">
          <button
            eamx-button
            type="button"
            variant="outline"
            (click)="onCancel()"
          >
            Cancel
          </button>
          <button eamx-button type="submit">Save</button>
        </div>
      </form>
    } @else {
      <eamx-editor-view
        class="cursor-pointer"
        [content]="content()"
        [height]="height()"
        (click)="onEdit()"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InteractiveEditor {
  readonly content = input<string>('');
  readonly height = input<string>('200px');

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
    this.isEditing.set(true);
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
