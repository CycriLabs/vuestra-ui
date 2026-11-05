import { Component, signal } from '@angular/core';
import { AutofocusDirective } from '@vuestra/components/autofocus';
import { Button } from '@vuestra/components/button';
import { ClickOutside } from '@vuestra/components/click-outside';
import { DebounceClickDirective } from '@vuestra/components/debounce-click';
import { History } from '@vuestra/components/history';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { KbdComponent } from '@vuestra/components/kbd';
import { MarkdownToHtml } from '@vuestra/components/markdown-to-html';
import { RepeatPipe } from '@vuestra/components/repeat';
import { ResizeObserverDirective } from '@vuestra/components/resize-observer';
import { Textarea } from '@vuestra/components/textarea';
import { TruncatePipe } from '@vuestra/components/truncate';
import { DemoComponents } from '../../../components/demo-components';

const MARKDOWN = `## Release notes

- **Faster** search
- Fixed the [date picker](/documentation/date-picker)`;

@Component({
  imports: [
    AutofocusDirective,
    Button,
    ClickOutside,
    DebounceClickDirective,
    DemoComponents,
    Icon,
    Input,
    KbdComponent,
    MarkdownToHtml,
    RepeatPipe,
    ResizeObserverDirective,
    Textarea,
    TruncatePipe,
  ],
  template: `
    <demo-container>
      <demo-title>Utilities</demo-title>
      <demo-description>
        Small directives, pipes and helpers from
        <code>@vuestra/components</code> that have no look of their own. Each
        has its own entry point, e.g.
        <code>@vuestra/components/debounce-click</code>.
      </demo-description>

      <demo-section id="autofocus" title="Autofocus (vxAutofocus)">
        <div class="flex flex-col items-start gap-3">
          <button variant="outline" vxButton (click)="showSearch.set(true)">
            Search
          </button>
          @if (showSearch()) {
            <input
              aria-label="Search"
              placeholder="Focused when it appears"
              vxAutofocus
              vxInput
              (keyup.escape)="showSearch.set(false)"
            />
          }
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          <code>input[vxAutofocus]</code> focuses the input once it is rendered,
          e.g. when it appears after a click. Only use it in reaction to the
          user, as moving the focus on page load skips content for screen reader
          users.
        </p>
      </demo-section>

      <demo-section id="click-outside" title="Click Outside (clickOutside)">
        <div
          class="rounded-lg border p-4 text-sm"
          (clickOutside)="outsideClicks.set(outsideClicks() + 1)"
        >
          Clicks outside of this box: {{ outsideClicks() }}
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          The <code>clickOutside</code> output fires for clicks anywhere else on
          the page, e.g. to close a popup. Re-exported from ngxtension. Also
          close it on Escape, as keyboard users don't click.
        </p>
      </demo-section>

      <demo-section
        id="debounce-click"
        title="Debounce Click (vxDebounceClick)"
      >
        <div class="flex items-center gap-4">
          <button
            vxButton
            vxDebounceClick
            [debounceTime]="500"
            (click)="rawClicks.set(rawClicks() + 1)"
            (debounceClick)="debouncedClicks.set(debouncedClicks() + 1)"
          >
            Save
          </button>
          <span class="text-sm">
            Clicks: {{ rawClicks() }}, saves: {{ debouncedClicks() }}
          </span>
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          <code>debounceClick</code> emits once the clicks pause for
          <code>debounceTime</code> ms (default: 500), e.g. against double
          submits. It stops the native click from propagating and prevents its
          default.
        </p>
      </demo-section>

      <demo-section id="hotkeys" title="Hotkeys (isTypingInForm)">
        <div
          class="flex flex-col gap-3"
          tabindex="-1"
          (keydown)="onHotkey($event)"
        >
          <p class="text-sm">
            Click here, then press <vx-kbd size="sm">+</vx-kbd>: {{ count() }}
          </p>
          <input
            aria-label="Typing here doesn't count"
            placeholder="Typing + here doesn't count"
            vxInput
          />
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          <code>isTypingInForm(event)</code> is true when a key event comes from
          an input, select, textarea or editable element. Check it before
          handling single-key shortcuts, so they don't fire while typing.
        </p>
      </demo-section>

      <demo-section id="repeat" title="Repeat (repeat)">
        <div aria-label="4 of 5 stars" class="flex" role="img">
          @for (i of 5 | repeat; track i) {
            <vx-icon aria-hidden="true" [class.text-primary]="i < 4">
              star
            </vx-icon>
          }
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          <code>&#64;for (i of 5 | repeat; track i)</code> loops a number of
          times. Re-exported from ngxtension.
        </p>
      </demo-section>

      <demo-section
        id="resize-observer"
        title="Resize Observer (vxResizeObserver)"
      >
        <div
          class="min-w-40 resize-x overflow-auto rounded-lg border p-4 text-sm"
          vxResizeObserver
          (widthChanged)="width.set($event)"
        >
          Drag the corner: {{ width() }} px wide
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          Emits <code>resized</code> with the content rect, and
          <code>widthChanged</code> and <code>heightChanged</code>, whenever the
          element changes its size, e.g. to switch a layout by the size of a
          panel instead of the window.
        </p>
      </demo-section>

      <demo-section id="truncate" title="Truncate (truncate)">
        <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt class="font-medium">Default</dt>
          <dd>{{ text | truncate }}</dd>
          <dt class="font-medium">40</dt>
          <dd>{{ text | truncate: 40 }}</dd>
          <dt class="font-medium">40, words</dt>
          <dd>{{ text | truncate: 40 : true }}</dd>
          <dt class="font-medium">40, words, …</dt>
          <dd>{{ text | truncate: 40 : true : '…' }}</dd>
        </dl>
        <p class="text-muted-foreground mt-3 text-sm">
          <code>truncate: limit : completeWords : ellipsis</code> shortens a
          text to <code>limit</code> characters (default: 25), at a word
          boundary with <code>completeWords</code>. For text in one line, the
          CSS class <code>truncate</code> keeps the full text for screen
          readers.
        </p>
      </demo-section>

      <demo-section id="markdown" title="Markdown (markdownToHtml)">
        <div class="grid gap-4 md:grid-cols-2">
          <textarea
            aria-label="Markdown"
            rows="6"
            vxTextarea
            [value]="markdown()"
            (input)="markdown.set($any($event.target).value)"
          ></textarea>
          <div
            class="[&_a]:text-primary rounded-lg border p-3 text-sm [&_a]:underline [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:ps-5"
            [innerHTML]="markdown() | markdownToHtml"
          ></div>
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          Converts Markdown to HTML with <code>marked</code> and sanitizes it,
          for <code>[innerHTML]</code>.
        </p>
      </demo-section>

      <demo-section id="history" title="History">
        <div class="flex flex-col items-start gap-3">
          <input
            aria-label="Title"
            vxInput
            [value]="title()"
            (input)="onTitleInput($any($event.target).value)"
          />
          <div class="flex gap-2">
            <button
              variant="outline"
              vxButton
              [disabled]="!history.canUndo()"
              (click)="undo()"
            >
              <vx-icon>undo</vx-icon>
              Undo
            </button>
            <button
              variant="outline"
              vxButton
              [disabled]="!history.canRedo()"
              (click)="redo()"
            >
              <vx-icon>redo</vx-icon>
              Redo
            </button>
          </div>
        </div>
        <p class="text-muted-foreground mt-3 text-sm">
          An undo/redo stack of snapshots. Call
          <code>record(previous)</code> before a change; records of the same
          <code>group</code> within a second are merged, so typing a word is one
          step. <code>undo(current)</code> and <code>redo(current)</code> return
          the snapshot to restore; <code>canUndo</code> and
          <code>canRedo</code> are signals.
        </p>
        <docs-code-block
          class="mt-3 block"
          language="ts"
          [code]="historyExample"
        />
      </demo-section>
    </demo-container>
  `,
})
export class UtilitiesDocs {
  protected readonly showSearch = signal(false);
  protected readonly outsideClicks = signal(0);
  protected readonly rawClicks = signal(0);
  protected readonly debouncedClicks = signal(0);
  protected readonly count = signal(0);
  protected readonly width = signal(0);
  protected readonly text =
    'The relaunch of the website brings a new design and a faster checkout.';
  protected readonly markdown = signal(MARKDOWN);

  protected readonly title = signal('Website relaunch');
  protected readonly history = new History<string>();
  protected readonly historyExample = `private readonly history = new History<string>();

onTitleInput(title: string) {
  this.history.record(this.title(), 'title');
  this.title.set(title);
}

undo() {
  const previous = this.history.undo(this.title());
  if (previous !== null) {
    this.title.set(previous);
  }
}`;

  protected onHotkey(event: KeyboardEvent) {
    if (event.key === '+' && !isTypingInForm(event)) {
      this.count.update(count => count + 1);
    }
  }

  protected onTitleInput(title: string) {
    this.history.record(this.title(), 'title');
    this.title.set(title);
  }

  protected undo() {
    const previous = this.history.undo(this.title());
    if (previous !== null) {
      this.title.set(previous);
    }
  }

  protected redo() {
    const next = this.history.redo(this.title());
    if (next !== null) {
      this.title.set(next);
    }
  }
}
