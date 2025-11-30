import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Button } from '../button';
import { EditorView } from './editor-view';
import { TextEditor } from './text-editor';

@Component({
  selector: 'eamx-interactive-editor',
  imports: [ReactiveFormsModule, Button, EditorView, TextEditor],
  template: `
    @if (isEditing()) {
      <form
        [formGroup]="group"
        (keydown.control.enter)="onSave()"
        (keydown.escape)="onCancel()"
        (ngSubmit)="onSave()"
      >
        <eamx-text-editor formControlName="content" [height]="height()" />
        <span class="text-muted text-small">Press Ctrl + Enter for saving</span>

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

  protected readonly group = new FormGroup({
    content: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
  });
  protected readonly isEditing = signal(false);

  constructor() {
    effect(() => {
      this.group.get('content')?.setValue(this.content(), { emitEvent: false });
    });
  }

  onEdit() {
    this.isEditing.set(true);
  }

  onSave() {
    if (this.group.invalid) {
      return;
    }

    this.isEditing.set(false);
    this.edited.emit(this.group.getRawValue().content);
  }

  onCancel() {
    this.isEditing.set(false);
  }
}
