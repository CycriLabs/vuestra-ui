export const PDF_NOTE_EDITOR_TEMPLATE = `
<ng-container *transloco="let t; prefix: 'notesApp'">
  @if (body(); as body) {
    <div class="relative min-w-0 grow">
      <pdf-annotator
        #annotator
        class="absolute inset-0"
        [annotations]="body.pages"
        [highlightColor]="highlightColor()"
        [showThumbnails]="showThumbnails()"
        [source]="source()"
        [tool]="tool()"
        [(page)]="page"
        (annotationsChange)="onAnnotations($event)"
        (loaded)="onLoaded($event.pageCount)"
        (quote)="onQuote($event)"
        (textExtracted)="onText($event)"
      />
      <div
        class="bg-background/95 absolute top-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-lg border p-1 shadow-sm backdrop-blur"
      >
        <button
          eamxButton
          size="icon-s"
          [attr.aria-label]="t('pdf-note.thumbnails')"
          [eamxTooltip]="t('pdf-note.thumbnails')"
          [variant]="showThumbnails() ? 'secondary' : 'none'"
          (click)="showThumbnails.set(!showThumbnails())"
        >
          <eamx-icon size="s">view_sidebar</eamx-icon>
        </button>
        <span class="bg-border mx-1 h-5 w-px"></span>
        <ink-toolbar
          [canRedo]="store.canRedo()"
          [canUndo]="store.canUndo()"
          [tools]="tools"
          [(tool)]="tool"
          (redo)="store.redo()"
          (undo)="store.undo()"
        />
        <span class="bg-border mx-1 h-5 w-px"></span>
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('pdf-note.bookmark')"
          [eamxTooltip]="t('pdf-note.bookmark')"
          (click)="toggleBookmark()"
        >
          <eamx-icon size="s" [class.text-primary]="bookmarked()">{{
            bookmarked() ? 'bookmark_added' : 'bookmark_add'
          }}</eamx-icon>
        </button>
        <button
          eamxButton
          size="icon-s"
          [attr.aria-label]="t('pdf-note.side-panel')"
          [eamxTooltip]="t('pdf-note.side-panel')"
          [variant]="panelOpen() ? 'secondary' : 'none'"
          (click)="panelOpen.set(!panelOpen())"
        >
          <eamx-icon size="s">right_panel_open</eamx-icon>
        </button>
      </div>
    </div>

    @if (panelOpen()) {
      <aside class="bg-background flex w-96 shrink-0 flex-col border-l max-[1000px]:absolute max-[1000px]:inset-y-0 max-[1000px]:right-0 max-[1000px]:z-20 max-[1000px]:shadow-xl">
        <div class="flex gap-1 border-b px-2 py-1.5">
          @for (option of panelTabs; track option) {
            <button
              class="rounded-md px-2.5 py-1 text-sm"
              type="button"
              [class.bg-muted]="panelTab() === option"
              [class.font-medium]="panelTab() === option"
              (click)="panelTab.set(option)"
            >
              {{ t('pdf-note.' + option) }}
            </button>
          }
        </div>
        <div class="min-h-0 grow overflow-y-auto p-4">
          @switch (panelTab()) {
            @case ('notes') {
              <rich-text
                [html]="store.content()"
                [placeholder]="t('pdf-note.notes-placeholder')"
                (htmlChange)="store.setContent($event, 'side-notes')"
                (openNote)="openNote($event)"
              />
            }
            @case ('annotations') {
              @for (entry of annotationList(); track entry.id) {
                <button
                  class="hover:bg-muted flex w-full flex-col gap-1 rounded-lg px-3 py-2 text-left text-sm"
                  type="button"
                  (click)="goTo(entry.page)"
                >
                  <span class="eamx-text-muted-xs flex items-center gap-1.5">
                    <span class="size-2.5 rounded-full" [style.background]="entry.color"></span>
                    {{ t('pdf-note.page') }} {{ entry.page }}
                  </span>
                  @if (entry.text) {
                    <span class="line-clamp-3">{{ entry.text }}</span>
                  }
                  @if (entry.comment) {
                    <span class="text-on-muted italic">{{ entry.comment }}</span>
                  }
                </button>
              } @empty {
                <p class="eamx-text-muted-sm">{{ t('pdf-note.no-annotations') }}</p>
              }
            }
            @case ('bookmarks') {
              @for (bookmark of body.bookmarks; track bookmark.page) {
                <div class="hover:bg-muted flex items-center gap-2 rounded-lg px-2 py-1">
                  <button class="flex grow items-center gap-2 text-left text-sm" type="button" (click)="goTo(bookmark.page)">
                    <eamx-icon class="text-primary" size="s">bookmark</eamx-icon>
                    <input
                      class="grow bg-transparent outline-none"
                      [attr.aria-label]="t('pdf-note.bookmark-label')"
                      [value]="bookmark.label"
                      (change)="renameBookmark(bookmark.page, $any($event.target).value)"
                      (click)="$event.stopPropagation()"
                    />
                    <span class="eamx-text-muted-xs">{{ bookmark.page }}</span>
                  </button>
                </div>
              } @empty {
                <p class="eamx-text-muted-sm">{{ t('pdf-note.no-bookmarks') }}</p>
              }
            }
            @case ('find') {
              <input
                class="bg-background mb-3 w-full rounded-md border px-2 py-1.5 text-sm"
                type="search"
                [attr.aria-label]="t('pdf-note.find')"
                [placeholder]="t('pdf-note.find-placeholder')"
                (input)="find($any($event.target).value)"
              />
              @for (match of matches(); track match.page) {
                <button
                  class="hover:bg-muted flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-sm"
                  type="button"
                  (click)="goTo(match.page)"
                >
                  <span>{{ t('pdf-note.page') }} {{ match.page }}</span>
                  <span class="eamx-text-muted-xs">{{ t('pdf-note.matches', { count: match.count }) }}</span>
                </button>
              }
            }
          }
        </div>
      </aside>
    }
  } @else {
    <div class="flex grow flex-col items-center justify-center gap-4 p-8">
      <eamx-icon class="text-on-muted" size="xl">picture_as_pdf</eamx-icon>
      <p class="text-on-muted">{{ t('pdf-note.missing') }}</p>
      <eamx-file-upload accept="application/pdf" (filesChanged)="attach($event)" />
    </div>
  }
</ng-container>
`;
