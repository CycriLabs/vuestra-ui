import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { humanReadableFileSize } from '@vuestra/components/file-upload';
import { Icon } from '@vuestra/components/icon';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AudioMarker } from '@vuestra/components/audio';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { AudioPlayer } from '@vuestra/components/audio';
import {
  AudioBlock,
  FileBlock,
  ImageBlock,
  NoteRefBlock,
} from '../../model/note-body-format';
import { typeIcon } from '../../model/note-meta';
import { NotesActions } from '../../state/notes-actions';
import { AssetUploader } from '../asset-uploader';
import { AssetImage } from '../shared/asset-image';
import { injectNoteLookup } from '../shared/inject-note-titles';

const IMAGE_WIDTHS = [33, 50, 75, 100];

@Component({
  selector: 'image-block-view',
  imports: [TranslocoDirective, AssetImage],
  template: `
    <figure
      *transloco="let t; prefix: 'notesApp.blocks'"
      class="group flex flex-col items-center gap-1"
    >
      <asset-image
        class="max-w-full"
        [alt]="block().caption"
        [assetId]="block().assetId"
        [style.width.%]="block().width"
      />
      <div class="flex w-full items-center gap-2">
        <input
          class="placeholder:text-muted-foreground/70 grow bg-transparent text-center text-sm outline-none"
          [attr.aria-label]="t('caption')"
          [placeholder]="t('caption')"
          [value]="block().caption"
          (change)="changed.emit({ caption: $any($event.target).value })"
        />
      </div>
      <div class="hidden gap-1 group-hover:flex">
        @for (width of widths; track width) {
          <button
            class="rounded px-1.5 text-xs"
            type="button"
            [class.bg-secondary]="block().width === width"
            [class.text-secondary-foreground]="block().width === width"
            (click)="changed.emit({ width })"
          >
            {{ width }}%
          </button>
        }
      </div>
    </figure>
  `,
})
export class ImageBlockView {
  readonly block = input.required<ImageBlock>();
  readonly changed = output<Partial<ImageBlock>>();
  protected readonly widths = IMAGE_WIDTHS;
}

@Component({
  selector: 'file-block-view',
  imports: [TranslocoDirective, Button, Icon],
  template: `
    <div
      *transloco="let t; prefix: 'notesApp.blocks'"
      class="bg-card flex items-center gap-3 rounded-xl border px-4 py-3"
    >
      <vx-icon class="text-muted-foreground">{{
        isPdf() ? 'picture_as_pdf' : 'draft'
      }}</vx-icon>
      <span class="flex min-w-0 grow flex-col">
        <span class="truncate font-medium">{{ block().fileName }}</span>
        <span class="text-muted-foreground text-xs">{{ size() }}</span>
      </span>
      @if (isPdf()) {
        <button size="sm" variant="outline" vxButton (click)="openAsPdf()">
          <vx-icon size="s">edit_document</vx-icon>
          {{ t('annotate') }}
        </button>
      }
      <button size="sm" variant="none" vxButton (click)="download()">
        <vx-icon size="s">download</vx-icon>
        {{ t('download') }}
      </button>
    </div>
  `,
})
export class FileBlockView {
  readonly block = input.required<FileBlock>();

  private readonly uploader = inject(AssetUploader);
  private readonly actions = inject(NotesActions);

  protected readonly isPdf = computed(
    () => this.block().mimeType === 'application/pdf'
  );
  protected readonly size = computed(() =>
    humanReadableFileSize(this.block().size)
  );

  protected async download() {
    const url = await this.uploader.url(this.block().assetId);
    const link = document.createElement('a');
    link.href = url;
    link.download = this.block().fileName;
    link.click();
  }

  /** Copies the PDF into its own PDF note for annotating. */
  protected async openAsPdf() {
    const bytes = await this.uploader.bytes(this.block().assetId);
    const file = new File([bytes as BlobPart], this.block().fileName, {
      type: 'application/pdf',
    });
    await this.actions.importPdf(file);
  }
}

@Component({
  selector: 'audio-block-view',
  imports: [TranslocoDirective, Icon, AudioPlayer],
  template: `
    <div
      *transloco="let t; prefix: 'notesApp.blocks'"
      class="bg-card flex flex-col gap-2 rounded-xl border px-4 py-3"
    >
      <div class="flex items-center gap-2">
        <vx-icon class="text-muted-foreground" size="s">graphic_eq</vx-icon>
        <input
          class="grow bg-transparent text-sm font-medium outline-none"
          [attr.aria-label]="t('recording-title')"
          [placeholder]="t('recording-title')"
          [value]="block().title"
          (change)="changed.emit({ title: $any($event.target).value })"
        />
      </div>
      <vx-audio-player
        [editable]="true"
        [markers]="block().markers"
        [src]="url()"
        (markersChange)="onMarkers($event)"
      />
    </div>
  `,
})
export class AudioBlockView {
  readonly block = input.required<AudioBlock>();
  readonly changed = output<Partial<AudioBlock>>();

  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly urlQuery = injectQuery(() =>
    this.repository.assetUrl(this.block().assetId)
  );
  protected readonly url = computed(() => this.urlQuery.data() ?? null);

  protected onMarkers(markers: AudioMarker[]) {
    this.changed.emit({ markers });
  }
}

@Component({
  selector: 'note-ref-block-view',
  imports: [RouterLink, TranslocoDirective, Icon],
  template: `
    <a
      *transloco="let t; prefix: 'notesApp'"
      class="bg-card hover:border-primary text-foreground flex items-center gap-3 rounded-xl border px-4 py-3"
      [attr.data-note-link]="block().noteLink"
      [routerLink]="['/notes/n', block().noteLink]"
    >
      <vx-icon class="text-muted-foreground" size="s">{{ icon() }}</vx-icon>
      <span class="flex min-w-0 grow flex-col">
        <span class="truncate font-medium">{{ title() || t('untitled') }}</span>
        <span class="text-muted-foreground line-clamp-1 text-xs">{{
          excerpt()
        }}</span>
      </span>
      <vx-icon class="text-muted-foreground" size="s">arrow_forward</vx-icon>
    </a>
  `,
})
export class NoteRefBlockView {
  readonly block = input.required<NoteRefBlock>();
  private readonly lookup = injectNoteLookup();
  private readonly note = computed(() =>
    this.lookup.byId().get(this.block().noteLink)
  );
  protected readonly title = computed(() =>
    this.lookup.title(this.block().noteLink)
  );
  protected readonly excerpt = computed(() => this.note()?.excerpt ?? '');
  protected readonly icon = computed(() => typeIcon(this.note()?.type));
}
