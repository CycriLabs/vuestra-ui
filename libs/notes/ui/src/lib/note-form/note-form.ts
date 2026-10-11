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
      <vx-form-field class="w-full">
        <label for="note-name" vxLabel>{{ t('name') }}</label>
        <input
          id="note-name"
          type="text"
          vxInput
          [formField]="form.name"
          [placeholder]="t('name')"
        />
      </vx-form-field>

      <vx-text-editor
        height="150px"
        [formField]="form.content"
        [placeholder]="t('content')"
      />
      <span class="vx-text-muted-xs">{{ t('save-hint') }}</span>

      <div class="flex justify-end gap-3">
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="pending()"
          (click)="cancelled.emit()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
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
