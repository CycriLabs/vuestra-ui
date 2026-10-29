import {
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Avatar } from '../avatar';
import { Button } from '../button';
import { Icon } from '../icon';
import { FileEntry, type FileSystemFileEntry } from './file-entry';

export function humanReadableFileSize(
  bytes: number,
  base: 1000 | 1024 = 1000
): string {
  if (bytes < base) {
    return `${bytes} B`;
  }

  const prefix = base === 1024 ? ['Ki', 'Mi', 'Gi'] : ['k', 'M', 'G'];
  let unit = -1;
  while (Math.abs(bytes) >= base && unit < prefix.length - 1) {
    bytes /= base;
    ++unit;
  }
  return `${bytes.toFixed(1)} ${prefix[unit]}B`;
}

@Component({
  selector: 'vx-file-list-item',
  imports: [Avatar, Button, Icon],
  template: `
    <vx-avatar shape="circle" size="l" [icon]="icon()" [image]="previewUrl()" />
    <div class="flex flex-col">
      <span class="vx-text-sm vx-text-bold"
        >{{ file().name }} ({{ fileSize() }})</span
      >
      <span class="vx-text-muted-xs">{{ file().type }}</span>
    </div>

    <div class="grow"></div>

    <button
      aria-label="Remove file"
      type="button"
      vx-button
      (click)="remove.emit()"
    >
      <vx-icon>delete</vx-icon>
    </button>
  `,
  styles: [
    `
      :host {
        border: 1px solid var(--border);
      }
    `,
  ],
  host: {
    class: 'flex items-center gap-2 p-2 rounded-md',
  },
})
export class FileListItemComponent {
  readonly file = input.required<File>();

  readonly remove = output<void>();

  protected readonly fileSize = computed(() =>
    humanReadableFileSize(this.file().size, 1000)
  );
  protected readonly icon = computed(() =>
    !this.file().type.startsWith('image') ? 'upload_file' : undefined
  );
  protected readonly previewUrl = computed(() =>
    this.file().type.startsWith('image')
      ? URL.createObjectURL(this.file())
      : undefined
  );
}

@Component({
  selector: 'vx-file-list',
  imports: [FileListItemComponent],
  template: `
    @if (files().length > 0) {
      @for (file of files(); track file.name + '-' + $index) {
        <vx-file-list-item [file]="file" (remove)="onRemoveFile(file)" />
      }
    }
  `,
})
export class FileListComponent {
  readonly files = input.required<File[]>();

  readonly remove = output<File>();

  onRemoveFile(file: File): void {
    this.remove.emit(file);
  }
}

@Component({
  selector: 'vx-file-upload',
  imports: [Button, FileListComponent],
  template: `
    <div
      class="drop-zone"
      [class.dragging-over]="isDraggingOverDropZone()"
      (dragleave)="onDragLeave()"
      (dragover)="onDragOver()"
      (drop)="onDrop($event)"
    >
      <input
        #fileInput
        class="hidden"
        type="file"
        [accept]="accept()"
        [attr.directory]="directory() || undefined"
        [attr.mozdirectory]="directory() || undefined"
        [attr.msdirectory]="directory() || undefined"
        [attr.odirectory]="directory() || undefined"
        [attr.webkitdirectory]="directory() || undefined"
        [multiple]="multiple()"
        (change)="onFileChange($event)"
      />
      <span class="drop-text">Drag & Drop your files or</span>
      <button
        type="button"
        vx-button
        [disabled]="disabled()"
        (click)="choose()"
      >
        Browse
      </button>
    </div>

    <vx-file-list
      class="my-2 flex flex-col gap-2"
      [files]="files()"
      (remove)="onRemoveFile($event)"
    />
  `,
  styles: [
    `
      .drop-zone {
        border: 2px dashed #ccc;
        border-radius: 8px;
        padding: 20px;
        text-align: center;
        cursor: pointer;
      }

      .dragging-over {
        border-color: #007bff;
        background-color: #f0f8ff;
      }

      .drop-text {
        display: block;
        margin-bottom: 10px;
      }
    `,
  ],
})
export class FileUpload {
  readonly accept = input('*');
  readonly directory = input(false);
  readonly disabled = input(false);
  readonly multiple = input(false);

  readonly filesChanged = output<File[]>();

  private readonly fileInput =
    viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly isDraggingOverDropZone = signal(false);
  protected readonly files = signal<File[]>([]);

  /** Forget the chosen files, e.g. once they have been uploaded. */
  clear(): void {
    this.files.set([]);
    this.fileInput().nativeElement.value = '';
  }

  choose(): void {
    this.fileInput().nativeElement.click();
  }

  onFileChange(event: Event): void {
    if (event.target) {
      const items = (event.target as HTMLInputElement).files;
      if (items) {
        this.checkFiles(items);
      }
    }
  }

  onDrop(event: DragEvent): boolean {
    this.isDraggingOverDropZone.set(false);
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
      let items: FileList | DataTransferItemList;
      if (event.dataTransfer.items) {
        items = event.dataTransfer.items;
      } else {
        items = event.dataTransfer.files;
      }
      this.checkFiles(items);
    }
    return false;
  }

  onDragOver(): boolean {
    this.isDraggingOverDropZone.set(true);
    return false;
  }

  onDragLeave(): boolean {
    this.isDraggingOverDropZone.set(false);
    return false;
  }

  private checkFiles(items: FileList | DataTransferItemList): void {
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item) {
        continue;
      }

      let entry: FileSystemEntry | null = null;
      if (this.canGetAsEntry(item)) {
        entry = item.webkitGetAsEntry();
      }

      if (!entry) {
        const fakeFileEntry: FileSystemFileEntry = {
          name: (item as File).name,
          isDirectory: false,
          isFile: true,
          file: <T>(callback: (filea: File) => T): T => callback(item as File),
        };
        const file = new FileEntry(fakeFileEntry.name, fakeFileEntry);
        this.addToQueue(file);
      } else if (entry.isFile) {
        const file = new FileEntry(entry.name, entry);
        this.addToQueue(file);
      } else if (entry.isDirectory) {
        this.traverseFileTree(entry, entry.name);
      }
    }
  }

  private canGetAsEntry(
    item: File | DataTransferItem
  ): item is DataTransferItem {
    return (
      item &&
      'webkitGetAsEntry' in item &&
      typeof item.webkitGetAsEntry === 'function'
    );
  }

  private traverseFileTree(item: FileSystemEntry, path: string): void {
    if (item.isFile) {
      const toUpload = new FileEntry(path, item);
      this.addToQueue(toUpload);
    } else {
      path = path + '/';
      const dirReader = (item as FileSystemDirectoryEntry).createReader();
      let entries: FileSystemEntry[] = [];

      const readEntries = () => {
        dirReader.readEntries(result => {
          if (!result.length) {
            // add empty folders
            if (entries.length === 0) {
              const toUpload = new FileEntry(path, item);
              this.addToQueue(toUpload);
            } else {
              for (let i = 0; i < entries.length; i++) {
                this.traverseFileTree(entries[i], path + entries[i].name);
              }
            }
          } else {
            // continue with the reading
            entries = entries.concat(result);
            readEntries();
          }
        });
      };

      readEntries();
    }
  }

  private addToQueue(fileEntry: FileEntry): void {
    if (!fileEntry.fileSystemEntry.isFile) {
      return;
    }

    // dropped entries provide their file asynchronously
    (fileEntry.fileSystemEntry as FileSystemFileEntry).file(file => {
      if (this.multiple()) {
        this.files.update(cur => [...cur, file]);
      } else {
        this.files.set([file]);
      }
      this.filesChanged.emit(this.files());
    });
  }

  onRemoveFile($event: File): void {
    if (!this.files().length) {
      return;
    }
    this.files.update(files => files.filter(file => file.name !== $event.name));
    this.filesChanged.emit(this.files());
  }
}
