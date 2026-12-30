import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { AttachmentStatus } from '@vuestra/attachments/api';
import {
  AttachmentLoader,
  AttachmentViewer,
  fileSize,
  ViewableAttachment,
} from '@vuestra/attachments/shared';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { TabImports } from '@vuestra/components/tabs';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DocumentDto } from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { EntityNotes } from '@vuestra/notes/shared';
import { STATUS_TRANSITIONS } from '../model/document-meta';
import { DocumentStatusTag } from '../shared/document-status-tag';
import { DocumentsActions } from '../state/documents-actions';
import { DocumentFileInfo } from './document-file-info';
import { DocumentMetadataForm } from './document-metadata-form';
import { DocumentVersions } from './document-versions';

/** Menu entries of the status changes, by the target status. */
const TRANSITIONS: Partial<
  Record<AttachmentStatus, { label: string; icon: string }>
> = {
  [AttachmentStatus.PUBLISHED]: { label: 'publish', icon: 'task' },
  [AttachmentStatus.ARCHIVED]: { label: 'archive', icon: 'archive' },
  [AttachmentStatus.RECOVERED]: {
    label: 'restore',
    icon: 'restore_from_trash',
  },
};

/**
 * A document with its metadata, a preview of the content, its versions and
 * notes, and the actions on it.
 */
@Component({
  selector: 'document-details',
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    MenuImports,
    TabImports,
    AttachmentViewer,
    EntityNotes,
    DocumentFileInfo,
    DocumentMetadataForm,
    DocumentStatusTag,
    DocumentVersions,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'documents.details'"
      class="flex h-full flex-col gap-3 overflow-auto p-4"
    >
      <header class="flex items-start gap-3">
        <div class="flex min-w-0 grow flex-col gap-1">
          <h2
            class="truncate text-lg font-semibold"
            [title]="document().displayName"
          >
            {{ document().displayName }}
          </h2>
          <div
            class="text-muted-foreground flex flex-wrap items-center gap-2 text-sm"
          >
            <document-status-tag [status]="document().status" />
            <span>{{ t('version', { version: document().version }) }}</span>
            <span>·</span>
            <span>{{ size() }}</span>
          </div>
        </div>

        <button
          size="sm"
          variant="outline"
          vx-button
          (click)="actions.download(document())"
        >
          <vx-icon size="s">download</vx-icon>
          {{ t('download') }}
        </button>
        <button
          size="icon-s"
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions')"
          [disabled]="actions.pending()"
          [vxMenuTrigger]="menu"
        >
          <vx-icon size="s">more_vert</vx-icon>
        </button>
        <vx-menu #menu="ngMenu">
          <ng-template ngMenuContent>
            @for (transition of transitions(); track transition.status) {
              <button
                vxMenuItem
                [value]="transition.status"
                (click)="setStatus(transition.status)"
              >
                <vx-icon size="s">{{ transition.icon }}</vx-icon>
                {{ t(transition.label) }}
              </button>
            }
            @if (!trashed()) {
              <button
                value="version"
                vxMenuItem
                (click)="actions.uploadVersion(document())"
              >
                <vx-icon size="s">upload</vx-icon>
                {{ t('upload-version') }}
              </button>
              <vx-menu-separator />
              <button
                value="delete"
                variant="destructive"
                vxMenuItem
                (click)="remove()"
              >
                <vx-icon size="s">delete</vx-icon>
                {{ t('delete') }}
              </button>
            }
          </ng-template>
        </vx-menu>
        <button
          size="icon-s"
          variant="none"
          vx-button
          [attr.aria-label]="t('close')"
          (click)="closePanel.emit()"
        >
          <vx-icon>close</vx-icon>
        </button>
      </header>

      <vx-tab-group stretchTabs="true" [(selectedTab)]="selectedTab">
        <vx-tab value="details" [label]="t('tabs.details')">
          <div class="flex flex-col gap-6 pt-3">
            <document-metadata-form [document]="document()" />
            <document-file-info [document]="document()" />
          </div>
        </vx-tab>
        <vx-tab value="preview" [label]="t('tabs.preview')">
          <ng-template ngTabContent>
            <attachment-viewer
              class="block pt-3"
              [attachment]="attachment()"
              [loader]="loader"
            />
          </ng-template>
        </vx-tab>
        <vx-tab value="versions" [label]="t('tabs.versions')">
          <ng-template ngTabContent>
            <document-versions class="block pt-3" [document]="document()" />
          </ng-template>
        </vx-tab>
        <vx-tab value="notes" [label]="t('tabs.notes')">
          <ng-template ngTabContent>
            <entity-notes
              businessModule="DOCUMENTS"
              businessType="DOCUMENT"
              class="block pt-3"
              [businessIdentifier]="document().id"
            />
          </ng-template>
        </vx-tab>
      </vx-tab-group>
    </div>
  `,
  host: { class: 'block h-full' },
})
export class DocumentDetails {
  protected readonly actions = inject(DocumentsActions);
  private readonly repository = inject(DocumentsRepository);

  readonly document = input.required<DocumentDto>();

  readonly closePanel = output<void>();

  /** The shown tab; another document starts with its details. */
  protected readonly selectedTab = linkedSignal<string, string>({
    source: () => this.document().id,
    // also runs when the document changes, e.g. gets a new version
    computation: (id, previous) =>
      previous?.source === id ? previous.value : 'details',
  });

  protected readonly size = computed(() => fileSize(this.document().size));
  protected readonly trashed = computed(
    () => this.document().status === AttachmentStatus.DELETED
  );
  protected readonly transitions = computed(() =>
    (STATUS_TRANSITIONS[this.document().status] ?? []).flatMap(status => {
      const transition = TRANSITIONS[status];
      return transition ? [{ status, ...transition }] : [];
    })
  );

  protected readonly attachment = computed<ViewableAttachment>(() => {
    const document = this.document();
    return { ...document, mimeType: document.fileType };
  });
  protected readonly loader: AttachmentLoader = attachment =>
    this.repository.download(attachment.id);

  protected setStatus(status: AttachmentStatus) {
    void this.actions.setStatus([this.document()], status);
  }

  /** Moves the document to the trash and closes the details. */
  protected async remove() {
    if (await this.actions.delete([this.document()])) {
      this.closePanel.emit();
    }
  }
}
