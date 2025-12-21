import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FileUpload } from '@eam-js/components/file-upload';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, FileUpload],
  template: `
    <demo-container>
      <demo-title>File upload</demo-title>
      <demo-description>
        The <code>eamx-file-upload</code> component is a drag and drop area for
        uploading files
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-file-upload (filesChanged)="onFilesChanged($event)" />

        <button (click)="upload()">Upload</button>
      </demo-section>

      <demo-section id="multiple-files" title="Multiple Files">
        <eamx-file-upload
          [multiple]="true"
          (filesChanged)="onFilesChanged($event)"
        />

        <button (click)="upload()">Upload</button>
      </demo-section>

      <demo-section id="accept" title="Accept">
        <eamx-file-upload
          [accept]="'.jpg,.png'"
          [multiple]="true"
          (filesChanged)="onFilesChanged($event)"
        />

        <button (click)="upload()">Upload</button>
      </demo-section>

      <demo-section id="directory-upload" title="Directory Upload">
        <eamx-file-upload
          [directory]="true"
          [multiple]="true"
          (filesChanged)="onFilesChanged($event)"
        />

        <button (click)="upload()">Upload</button>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>multiple</code>: boolean - Allow multiple file selection
          </li>
          <li>
            <code>accept</code>: string - Comma-separated list of accepted file
            types (e.g., '.jpg,.png')
          </li>
          <li><code>directory</code>: boolean - Enable directory upload</li>
          <li><code>disabled</code>: boolean - Disable the upload component</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileUploadDocs {
  private readonly files = signal<File[]>([]);

  onFilesChanged(files: File[]): void {
    this.files.set(files);
  }

  upload() {
    alert(
      'You clicked the upload button. Uploading files: ' + this.files().length
    );
  }
}
