export const PAGE_EDITOR_TEMPLATE = `
<ng-container *transloco="let t; prefix: 'notesApp'">
  <div class="pointer-events-none sticky top-0 z-[5] flex justify-center py-2">
    <div
      class="bg-background/95 pointer-events-auto flex items-center gap-1 rounded-lg border p-1 shadow-sm backdrop-blur"
    >
      <ink-toolbar
        [canRedo]="store.canRedo()"
        [canUndo]="store.canUndo()"
        [tools]="tools"
        [(tool)]="tool"
        (redo)="store.redo()"
        (undo)="store.undo()"
      />
      <span class="bg-border mx-1 h-5 w-px"></span>
      @for (option of inserts; track option.type) {
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('blocks.insert-' + option.type)"
          [eamxTooltip]="t('blocks.insert-' + option.type)"
          (click)="insert(option.type)"
        >
          <eamx-icon size="s">{{ option.icon }}</eamx-icon>
        </button>
      }
      @if (uploader.pending()) {
        <eamx-icon class="text-on-muted animate-spin" size="s">progress_activity</eamx-icon>
      }
    </div>
  </div>

  <article
    class="mx-auto w-full max-w-3xl px-6 pb-10 md:px-14"
    (dragover)="onDragOver($event)"
    (drop)="onDrop($event)"
    (paste)="onPaste($event)"
    (titleSubmitted)="focusFirstText()"
  >
    <note-title class="pt-6" [autofocusEmpty]="true" />
    <tag-editor class="pt-3" />

    <div
      cdkDropList
      class="flex flex-col gap-3 pt-6"
      (cdkDropListDropped)="onReorder($event)"
    >
      @for (block of blocks(); track block.id; let i = $index; let last = $last) {
        <div
          cdkDrag
          class="group relative"
          cdkDragLockAxis="y"
          [cdkDragData]="i"
          (focusin)="activeBlock.set(block.id)"
          (pointerdown)="activeBlock.set(block.id)"
        >
          <div
            class="absolute top-0 -left-12 hidden items-center gap-0.5 group-focus-within:flex group-hover:flex"
          >
            <button
              cdkDragHandle
              class="text-on-muted hover:bg-muted flex size-6 cursor-grab items-center justify-center rounded"
              type="button"
              [attr.aria-label]="t('blocks.drag')"
            >
              <eamx-icon size="s">drag_indicator</eamx-icon>
            </button>
            <button
              class="text-on-muted hover:bg-muted flex size-6 items-center justify-center rounded"
              type="button"
              [attr.aria-label]="t('blocks.actions')"
              [eamxMenuTrigger]="blockMenu"
            >
              <eamx-icon size="s">more_vert</eamx-icon>
            </button>
          </div>
          <eamx-menu #blockMenu="ngMenu">
            <ng-template ngMenuContent>
              @for (option of inserts; track option.type) {
                <button eamxMenuItem [value]="option.type" (click)="insert(option.type, block.id)">
                  <eamx-icon size="s">{{ option.icon }}</eamx-icon>
                  {{ t('blocks.insert-' + option.type) }}
                </button>
              }
              <eamx-menu-separator />
              <button eamxMenuItem value="up" [disabled]="i === 0" (click)="move(i, i - 1)">
                <eamx-icon size="s">arrow_upward</eamx-icon>
                {{ t('blocks.move-up') }}
              </button>
              <button eamxMenuItem value="down" [disabled]="last" (click)="move(i, i + 1)">
                <eamx-icon size="s">arrow_downward</eamx-icon>
                {{ t('blocks.move-down') }}
              </button>
              <button eamxMenuItem value="duplicate" (click)="duplicate(block.id)">
                <eamx-icon size="s">content_copy</eamx-icon>
                {{ t('blocks.duplicate') }}
              </button>
              <button eamxMenuItem value="delete" variant="destructive" (click)="remove(block.id)">
                <eamx-icon size="s">delete</eamx-icon>
                {{ t('blocks.delete') }}
              </button>
            </ng-template>
          </eamx-menu>

          @switch (block.type) {
            @case ('text') {
              <rich-text
                #text
                [html]="block.html"
                [key]="block.id"
                [placeholder]="i === 0 ? t('editor.placeholder') : ''"
                (files)="controller.addFiles($event, block.id)"
                (htmlChange)="onText(block.id, $event)"
                (leave)="leave(block.id, $event)"
                (linkTrigger)="controller.openLinkPicker($event, text)"
                (openNote)="openNote($event)"
                (removeEmpty)="removeEmpty(block.id)"
              />
            }
            @case ('ink') {
              <ink-block-view
                [block]="block"
                [resizeLabel]="t('blocks.resize')"
                [tool]="tool()"
                (blockChange)="onInk($event.block, $event.group)"
              />
            }
            @case ('image') {
              <image-block-view [block]="block" (changed)="change(block.id, $event)" />
            }
            @case ('audio') {
              <audio-block-view [block]="block" (changed)="change(block.id, $event)" />
            }
            @case ('file') {
              <file-block-view [block]="block" />
            }
            @case ('note-ref') {
              <note-ref-block-view [block]="block" />
            }
          }
        </div>
      }
    </div>

    @if (controller.recordingAfter() !== null) {
      <audio-recorder
        class="bg-card mt-4 rounded-xl border"
        (cancelled)="controller.recordingAfter.set(null)"
        (recorded)="controller.saveRecording($event)"
      />
    }

    <div
      class="text-on-muted/0 hover:text-on-muted mt-2 flex min-h-48 cursor-text items-start justify-center pt-4 text-xs transition-colors"
      (click)="onTailClick()"
      (pointerdown)="onTailPointer($event)"
    >
      {{ t('editor.tail-hint') }}
    </div>
  </article>

  @if (controller.linkPicker(); as picker) {
    <note-link-picker
      class="fixed z-50"
      [excludeId]="store.id()"
      [style.left.px]="picker.left"
      [style.top.px]="picker.top + 6"
      (cancelled)="controller.cancelLink()"
      (picked)="controller.pickLink($event)"
    />
  }
  <input
    #fileInput
    class="hidden"
    multiple
    type="file"
    [accept]="controller.accept()"
    (change)="controller.onFileInput($any($event.target))"
  />
</ng-container>
`;
