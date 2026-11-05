import { Component, input, linkedSignal, output } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  required,
  submit,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { VpTextEditor } from '@vuestra/pro/text-editor';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteDto } from '@vuestra/notes/api';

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
    VpTextEditor,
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

      <vp-text-editor
        height="150px"
        [formField]="form.content"
        [placeholder]="t('content')"
      />
      <span class="text-muted-foreground text-xs">{{ t('save-hint') }}</span>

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
