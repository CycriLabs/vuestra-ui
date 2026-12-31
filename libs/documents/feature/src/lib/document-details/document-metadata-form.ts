import { TagInput } from '@vuestra/components/tag-input';
import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  required,
} from '@angular/forms/signals';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { Button } from '@vuestra/components/button';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { Tag } from '@vuestra/components/tag';
import { Textarea } from '@vuestra/components/textarea';
import { injectQuery } from '@vuestra/core/http';
import {
  translateObjectSignal,
  translateSignal,
  TranslocoDirective,
} from '@vuestra/core/i18n';
import {
  DOCUMENT_TYPES,
  DocumentDto,
  DocumentType,
} from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import {
  documentChanges,
  documentFormValue,
  DocumentFormValue,
} from '../model/document-changes';
import { UNFILED } from '../model/documents-params';
import { folderOptions } from '../model/folder-tree';
import { DocumentsActions } from '../state/documents-actions';
import { normalizeTag, TAG_SEPARATORS } from '../model/document-meta';

/**
 * Edits the name, description, type, folder and tags of a document. Edits
 * are kept until this metadata changes on the server; a new version of the
 * content does not discard them.
 */
@Component({
  selector: 'document-metadata-form',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    Button,
    TagInput,
    FormFieldImports,
    Icon,
    Input,
    Select,
    Tag,
    Textarea,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'documents.details.form'"
      class="flex flex-col gap-3"
      [attr.aria-label]="t('label')"
      [formRoot]="form"
    >
      @if (readonly()) {
        <p class="text-muted-foreground text-sm" role="note">
          {{ t('trashed') }}
        </p>
      }

      <vx-form-field>
        <label for="document-name" vxLabel>{{ t('name') }}</label>
        <input
          id="document-name"
          type="text"
          vxInput
          [formField]="form.displayName"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="document-description" vxLabel>
          {{ t('description') }}
        </label>
        <textarea
          id="document-description"
          rows="3"
          vxTextarea
          [formField]="form.description"
          [placeholder]="t('description-placeholder')"
        ></textarea>
      </vx-form-field>

      <div class="grid gap-3 sm:grid-cols-2">
        <vx-form-field>
          <label for="document-type" vxLabel>{{ t('type') }}</label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="document-type"
            [formField]="form.documentType"
            [items]="typeOptions()"
            [placeholder]="t('no-type')"
          />
        </vx-form-field>

        <vx-form-field>
          <label for="document-folder" vxLabel>{{ t('folder') }}</label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="document-folder"
            [clearable]="false"
            [formField]="form.folder"
            [items]="folderOptions()"
          />
        </vx-form-field>
      </div>

      @if (readonly()) {
        <div class="flex flex-col gap-1.5">
          <span vxLabel>{{ t('tags') }}</span>
          <div class="flex flex-wrap gap-1.5">
            @for (tag of model().tags; track tag) {
              <vx-tag variant="secondary">#{{ tag }}</vx-tag>
            } @empty {
              <span class="text-muted-foreground text-sm">–</span>
            }
          </div>
        </div>
      } @else {
        <vx-form-field>
          <label for="document-tags" vxLabel>{{ t('tags') }}</label>
          <vx-tag-input
            id="document-tags"
            prefix="#"
            [normalize]="normalizeTag"
            [separators]="tagSeparators"
            [suggestions]="tagSuggestions()"
            [value]="model().tags"
            (valueChange)="setTags($event)"
          />
        </vx-form-field>
      }

      @if (!readonly()) {
        <div class="flex justify-end gap-2">
          <button
            type="button"
            variant="outline"
            vx-button
            [disabled]="!dirty() || actions.pending()"
            (click)="reset()"
          >
            {{ t('reset') }}
          </button>
          <button
            type="submit"
            vx-button
            [disabled]="!dirty() || actions.pending()"
          >
            <vx-icon>save</vx-icon>
            {{ t('save') }}
          </button>
        </div>
      }
    </form>
  `,
})
export class DocumentMetadataForm {
  protected readonly actions = inject(DocumentsActions);
  private readonly repository = inject(DocumentsRepository);

  readonly document = input.required<DocumentDto>();

  /** The document as stored; a refetch of the same state keeps the edits. */
  private readonly stored = computed(() => this.document(), {
    equal: (a, b) => a.id === b.id && a.updated === b.updated,
  });
  protected readonly model = linkedSignal<
    DocumentDto,
    ReturnType<typeof formModel>
  >({
    source: this.stored,
    computation: (document, previous) =>
      previous && sameMetadata(previous.source, document)
        ? previous.value
        : formModel(documentFormValue(document)),
  });
  protected readonly readonly = computed(
    () => this.stored().status === AttachmentStatus.DELETED
  );
  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.displayName);
      disabled(schemaPath, () => this.readonly());
    },
    { submission: { action: () => this.save() } }
  );
  private readonly changes = computed(() => {
    const { folder, ...value } = this.model();
    return documentChanges(this.stored(), {
      ...value,
      folderId: folder === UNFILED ? null : folder,
    });
  });
  protected readonly dirty = computed(
    () => Object.keys(this.changes()).length > 0
  );

  private readonly tagsInput = viewChild(TagInput);
  protected readonly normalizeTag = normalizeTag;
  protected readonly tagSeparators = TAG_SEPARATORS;
  private readonly foldersQuery = injectQuery(() => this.repository.folders());
  private readonly tagsQuery = injectQuery(() => this.repository.tags());
  private readonly typeLabels = translateObjectSignal('types');
  private readonly topLevel = translateSignal('folders.top-level');

  protected readonly typeOptions = computed(() =>
    DOCUMENT_TYPES.map((type: DocumentType) => ({
      value: type,
      label: this.typeLabels()[type] ?? type,
    }))
  );
  protected readonly folderOptions = computed(() => [
    { value: UNFILED, label: this.topLevel() },
    ...folderOptions(this.foldersQuery.data()?.data ?? []),
  ]);
  protected readonly tagSuggestions = computed(
    () => this.tagsQuery.data()?.data.map(tag => tag.name) ?? []
  );

  protected setTags(tags: string[]) {
    this.model.update(model => ({ ...model, tags }));
  }

  protected reset() {
    this.model.set(formModel(documentFormValue(this.stored())));
  }

  private async save() {
    // a tag still being typed is added
    this.tagsInput()?.commit();
    const changes = this.changes();
    if (this.readonly() || Object.keys(changes).length === 0) {
      return;
    }
    await this.actions.edit(this.stored(), changes);
  }
}

/** Whether edits of the one state still apply to the other. */
function sameMetadata(a: DocumentDto, b: DocumentDto) {
  return (
    a.id === b.id &&
    a.status === b.status &&
    Object.keys(documentChanges(a, documentFormValue(b))).length === 0
  );
}

/** The form value with the folder as select value. */
function formModel({ folderId, ...value }: DocumentFormValue) {
  return { ...value, folder: folderId ?? UNFILED };
}
