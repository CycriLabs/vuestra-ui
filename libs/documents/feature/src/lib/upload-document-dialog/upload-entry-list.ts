import { booleanAttribute, Component, input, output } from '@angular/core';
import { fileIcon, fileSize } from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Progress } from '@vuestra/components/progress';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { UploadEntry } from '../model/upload-entry';

/** The files of an upload with their progress, errors and duplicates. */
@Component({
  selector: 'upload-entry-list',
  imports: [TranslocoDirective, Button, Icon, Progress],
  template: `
    <ul
      *transloco="let t; prefix: 'documents.upload'"
      class="flex flex-col gap-2"
      [attr.aria-label]="t('files')"
    >
      @for (entry of entries(); track entry.id) {
        <li class="flex flex-col gap-1 rounded-md border p-2">
          <div class="flex items-center gap-2">
            <vx-icon class="text-muted-foreground" size="s">{{
              icon(entry)
            }}</vx-icon>
            <span class="grow truncate text-sm">{{ entry.file.name }}</span>
            <span class="text-muted-foreground text-xs tabular-nums">{{
              size(entry)
            }}</span>
            @switch (entry.state) {
              @case ('done') {
                <vx-icon class="text-success" size="s">check_circle</vx-icon>
              }
              @case ('failed') {
                <vx-icon class="text-destructive" size="s">error</vx-icon>
              }
              @case ('queued') {
                @if (removable()) {
                  <button
                    size="icon-xs"
                    variant="none"
                    vx-button
                    [attr.aria-label]="t('remove', { name: entry.file.name })"
                    (click)="removed.emit(entry)"
                  >
                    <vx-icon size="s">close</vx-icon>
                  </button>
                }
              }
            }
          </div>
          @if (entry.state === 'uploading') {
            <vx-progress
              size="s"
              [label]="t('progress', { name: entry.file.name })"
              [percentage]="entry.progress"
            />
          }
          @if (entry.error) {
            <span class="text-destructive text-xs">{{ entry.error }}</span>
          }
          @if (entry.duplicates?.length) {
            <span class="text-warning text-xs" role="status">
              {{ t('duplicate', { names: duplicateNames(entry) }) }}
            </span>
          }
        </li>
      }
    </ul>
  `,
})
export class UploadEntryList {
  readonly entries = input.required<UploadEntry[]>();
  /** Whether queued files can be removed, i.e. before the upload starts. */
  readonly removable = input(false, { transform: booleanAttribute });

  readonly removed = output<UploadEntry>();

  protected icon(entry: UploadEntry) {
    return fileIcon(entry.file.type);
  }

  protected size(entry: UploadEntry) {
    return fileSize(entry.file.size);
  }

  protected duplicateNames(entry: UploadEntry) {
    return (entry.duplicates ?? [])
      .map(duplicate => duplicate.displayName)
      .join(', ');
  }
}
