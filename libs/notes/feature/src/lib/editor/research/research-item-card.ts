import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ResearchItem, ResearchItemKind } from '../../model/note-body-format';
import { AssetImage } from '../shared/asset-image';

export const RESEARCH_ICONS: Record<ResearchItemKind, string> = {
  link: 'link',
  quote: 'format_quote',
  image: 'screenshot_monitor',
  file: 'picture_as_pdf',
  note: 'sticky_note_2',
};

/** One collected source with its quote/preview and personal notes. */
@Component({
  selector: 'research-item-card',
  imports: [RouterLink, TranslocoDirective, Button, Icon, AssetImage],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.research'">
      <div class="flex items-start gap-3">
        <span
          class="bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-lg"
        >
          <vx-icon size="s">{{ icon() }}</vx-icon>
        </span>
        <div class="flex min-w-0 grow flex-col gap-1.5">
          <input
            class="placeholder:text-muted-foreground/70 bg-transparent font-medium outline-none"
            [attr.aria-label]="t('title')"
            [placeholder]="t('title-placeholder')"
            [value]="item().title"
            (change)="patch('title', $any($event.target).value)"
          />
          @if (item().kind === 'link' || item().url) {
            <div class="flex items-center gap-2 text-sm">
              <input
                class="text-primary min-w-0 grow bg-transparent outline-none"
                type="url"
                [attr.aria-label]="t('url')"
                [placeholder]="t('url')"
                [value]="item().url"
                (change)="patch('url', $any($event.target).value)"
              />
              @if (item().url) {
                <a
                  class="text-muted-foreground hover:text-primary"
                  rel="noopener noreferrer"
                  target="_blank"
                  [attr.aria-label]="t('open-link')"
                  [href]="item().url"
                >
                  <vx-icon size="s">open_in_new</vx-icon>
                </a>
              }
            </div>
          }
          @if (item().kind === 'quote') {
            <textarea
              class="border-border placeholder:text-muted-foreground/70 resize-y border-l-[3px] bg-transparent py-1 pl-3 italic outline-none"
              rows="3"
              [attr.aria-label]="t('quote')"
              [placeholder]="t('quote')"
              [value]="item().text"
              (change)="patch('text', $any($event.target).value)"
            ></textarea>
          }
          @if (item().kind === 'image' && item().assetId) {
            <asset-image
              class="max-w-md"
              [alt]="item().title"
              [assetId]="item().assetId!"
            />
          }
          @if (item().noteLink) {
            <a
              class="self-start"
              size="sm"
              variant="outline"
              vxButton
              [routerLink]="['/notes/n', item().noteLink]"
            >
              <vx-icon size="s">{{
                item().kind === 'file' ? 'edit_document' : 'arrow_forward'
              }}</vx-icon>
              {{ t(item().kind === 'file' ? 'open-pdf' : 'open-note') }}
            </a>
          }
          <textarea
            class="placeholder:text-muted-foreground/70 resize-y bg-transparent text-sm outline-none"
            rows="2"
            [attr.aria-label]="t('comment')"
            [placeholder]="t('comment')"
            [value]="item().comment"
            (change)="patch('comment', $any($event.target).value)"
          ></textarea>
          <div
            class="text-muted-foreground flex flex-wrap items-center gap-2 text-xs"
          >
            <input
              class="min-w-40 grow bg-transparent outline-none"
              [attr.aria-label]="t('citation')"
              [placeholder]="t('citation')"
              [value]="item().citation"
              (change)="patch('citation', $any($event.target).value)"
            />
            <input
              class="w-40 bg-transparent outline-none"
              [attr.aria-label]="t('tags')"
              [placeholder]="t('tags')"
              [value]="tagText()"
              (change)="setTags($any($event.target).value)"
            />
          </div>
        </div>
        <div
          class="flex shrink-0 flex-col opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100"
        >
          <button
            size="icon-xs"
            variant="none"
            vxButton
            [attr.aria-label]="t('move-up')"
            (click)="move.emit(-1)"
          >
            <vx-icon size="s">arrow_upward</vx-icon>
          </button>
          <button
            size="icon-xs"
            variant="none"
            vxButton
            [attr.aria-label]="t('move-down')"
            (click)="move.emit(1)"
          >
            <vx-icon size="s">arrow_downward</vx-icon>
          </button>
          <button
            size="icon-xs"
            variant="none"
            vxButton
            [attr.aria-label]="t('copy-citation')"
            (click)="copyCitation()"
          >
            <vx-icon size="s">content_copy</vx-icon>
          </button>
          <button
            size="icon-xs"
            variant="none"
            vxButton
            [attr.aria-label]="t('delete')"
            (click)="removed.emit()"
          >
            <vx-icon size="s">delete</vx-icon>
          </button>
        </div>
      </div>
    </ng-container>
  `,
  host: { class: 'bg-card group block rounded-xl border p-4' },
})
export class ResearchItemCard {
  readonly item = input.required<ResearchItem>();
  readonly changed = output<Partial<ResearchItem>>();
  readonly removed = output<void>();
  readonly move = output<number>();

  protected readonly icon = computed(() => RESEARCH_ICONS[this.item().kind]);
  protected readonly tagText = computed(() =>
    this.item()
      .tags.map(tag => `#${tag}`)
      .join(' ')
  );

  protected patch(
    key: 'title' | 'url' | 'text' | 'comment' | 'citation',
    value: string
  ) {
    if (value !== this.item()[key]) {
      this.changed.emit({ [key]: value });
    }
  }

  protected setTags(value: string) {
    const tags = value
      .split(/[\s,]+/)
      .map(tag => tag.replace(/^#/, '').toLowerCase())
      .filter(Boolean);
    this.changed.emit({ tags: [...new Set(tags)] });
  }

  /** Copies a plain citation: "Quote" — Title, citation, URL. */
  protected copyCitation() {
    const item = this.item();
    const parts = [
      item.text ? `"${item.text}"` : '',
      [item.title, item.citation, item.url].filter(Boolean).join(', '),
    ].filter(Boolean);
    navigator.clipboard?.writeText(parts.join(' — '));
  }
}
