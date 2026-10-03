import { Component, input, linkedSignal, output } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  required,
  submit,
} from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { TextEditorComponent } from '@eam-js/components/text-editor';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteDto } from '@eam-js/notes/api';

export interface NoteFormValue {
  name: string;
  content: string;
}

@Component({
  selector: 'note-form',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    Button,
    FormFieldImports,
    Input,
    LoadingButtonDirective,
    TextEditorComponent,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'notes'"
      class="flex flex-col gap-2"
      [formRoot]="form"
      (keydown.control.enter)="onSave()"
      (keydown.escape)="cancelled.emit()"
    >
      <eamx-form-field class="w-full">
        <label eamxLabel for="note-name">{{ t('name') }}</label>
        <input
          eamxInput
          id="note-name"
          type="text"
          [formField]="form.name"
          [placeholder]="t('name')"
        />
      </eamx-form-field>

      <eamx-text-editor
        height="150px"
        [formField]="form.content"
        [placeholder]="t('content')"
      />
      <span class="eamx-text-muted-xs">{{ t('save-hint') }}</span>

      <div class="flex justify-end gap-3">
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="pending()"
          (click)="cancelled.emit()"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="pending()"
          [loading]="pending()"
        >
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class NoteForm {
  readonly note = input<NoteDto | null>(null);
  readonly pending = input(false);

  readonly saved = output<NoteFormValue>();
  readonly cancelled = output<void>();

  protected readonly model = linkedSignal<NoteFormValue>(() => ({
    name: this.note()?.name ?? '',
    content: this.note()?.content ?? '',
  }));
  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.name);
    },
    {
      submission: {
        action: async f => {
          const { name, content } = f().value();
          this.saved.emit({ name: name.trim(), content });
        },
      },
    }
  );

  onSave() {
    submit(this.form);
  }
}
