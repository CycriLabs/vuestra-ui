import { Component, signal } from '@angular/core';
import {
  disabled,
  form,
  FormField,
  maxLength,
  minLength,
  readonly,
  validate,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { Checkbox } from '@vuestra/components/checkbox';
import { FileUpload } from '@vuestra/components/file-upload';
import { FormFieldImports } from '@vuestra/components/form-field';
import { DemoComponents } from '../../../../components/demo-components';

const MAX_FILE_SIZE = 1_000_000;

@Component({
  imports: [
    Button,
    Checkbox,
    DemoComponents,
    FileUpload,
    FormField,
    FormFieldImports,
  ],
  template: `
    <demo-container>
      <demo-title>File upload</demo-title>
      <demo-description>
        The <code>vx-file-upload</code> component is a drag and drop area for
        uploading files. It implements
        <code>FormValueControl&lt;File[]&gt;</code>: the
        <code>value</code> holds the chosen files, and setting
        <code>[]</code> clears the list.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-file-upload [(value)]="files" />
        <p class="text-muted-foreground text-xs">
          Chosen: {{ files().length }} file(s)
        </p>
      </demo-section>

      <demo-section id="multiple-files" title="Multiple Files">
        <vx-file-upload [multiple]="true" [(value)]="files" />
      </demo-section>

      <demo-section id="accept" title="Accept">
        <vx-file-upload
          accept=".jpg,.png"
          [multiple]="true"
          [(value)]="files"
        />
      </demo-section>

      <demo-section id="directory-upload" title="Directory Upload">
        <vx-file-upload
          [directory]="true"
          [multiple]="true"
          [(value)]="files"
        />
      </demo-section>

      <demo-section id="signal-forms" title="Signal Forms">
        <p>
          With <code>[formField]</code> the field state applies: here
          <code>minLength()</code>, <code>maxLength()</code> and a size check on
          the files, <code>disabled()</code> and <code>readonly()</code>.
          Resetting the form clears the list.
        </p>
        <vx-form-field>
          <label for="attachments" vxLabel>Attachments</label>
          <vx-file-upload
            id="attachments"
            [formField]="uploadForm.attachments"
            [multiple]="true"
          />
          <vx-hint>1 to 3 files of at most 1 MB each.</vx-hint>
        </vx-form-field>
        <button
          size="sm"
          type="button"
          variant="outline"
          vxButton
          (click)="uploadForm().reset({ attachments: [] })"
        >
          Reset
        </button>

        <ng-template demo-controls>
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-2 text-sm">
              <vx-checkbox id="upload-disabled" [(checked)]="uploadDisabled" />
              <label for="upload-disabled">Disabled</label>
            </div>
            <div class="flex items-center gap-2 text-sm">
              <vx-checkbox id="upload-readonly" [(checked)]="uploadReadonly" />
              <label for="upload-readonly">Read-only</label>
            </div>
          </div>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>value</code>: model&lt;File[]&gt; - The chosen files; with
            <code>[formField]</code> the field value
          </li>
          <li>
            <code>multiple</code>: boolean - Allow multiple file selection
          </li>
          <li>
            <code>accept</code>: string - Comma-separated list of accepted file
            types (e.g., '.jpg,.png')
          </li>
          <li><code>directory</code>: boolean - Enable directory upload</li>
          <li>
            <code>disabled</code>, <code>readonly</code> - No files can be added
            or removed; read-only keeps the browse button focusable. Set by
            <code>[formField]</code>
          </li>
          <li>
            <code>id</code>, <code>ariaDescribedby</code> - Set on the browse
            button
          </li>
          <li>
            <code>touch</code>: output&lt;void&gt; - Files were chosen or
            removed, or the browse button was left
          </li>
          <li><code>clear()</code> - Removes all files</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class FileUploadDocs {
  protected readonly files = signal<File[]>([]);

  protected readonly uploadDisabled = signal(false);
  protected readonly uploadReadonly = signal(false);
  protected readonly uploadForm = form(
    signal({ attachments: [] as File[] }),
    path => {
      minLength(path.attachments, 1, {
        message: 'Please attach at least one file.',
      });
      maxLength(path.attachments, 3, {
        message: 'Please attach at most 3 files.',
      });
      validate(path.attachments, ({ value }) =>
        value().some(file => file.size > MAX_FILE_SIZE)
          ? { kind: 'fileSize', message: 'Each file must be 1 MB or smaller.' }
          : null
      );
      disabled(path.attachments, () => this.uploadDisabled());
      readonly(path.attachments, () => this.uploadReadonly());
    }
  );
}
