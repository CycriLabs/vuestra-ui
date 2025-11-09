import { isPlatformBrowser, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  DestroyRef,
  inject,
  OnInit,
  PLATFORM_ID,
  TemplateRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { KbdComponent } from '../kbd';
import { COMMAND, CONTROL, ESCAPE, SEARCH_TRIGGER_KEY } from './keys';
import { IS_SEARCH_DIALOG_OPEN } from './providers';
import { SearchDialogComponent } from './search-dialog.component';

// TODO: better place needed
export const isApple =
  typeof window !== 'undefined' &&
  (/iPad|iPhone/.test(window.navigator.userAgent) ||
    window.navigator.userAgent.includes('Mac'));

@Component({
  selector: 'eamx-kbar-button',
  imports: [KbdComponent],
  template: `
    <button
      class="d-flex align-items-center gap-3 p-2 rounded border-0"
      title="Search"
      type="button"
      (click)="toggleDialog($event)"
    >
      <svg
        aria-hidden="true"
        fill="inherit"
        height="16"
        width="16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14.583 15.48 9.104 10a4.591 4.591 0 0 1-1.458.844 5.156 5.156 0 0 1-1.771.302c-1.5 0-2.77-.52-3.813-1.563C1.022 8.542.5 7.285.5 5.813c0-1.473.52-2.73 1.563-3.771C3.103 1 4.367.479 5.854.479 7.326.48 8.58 1 9.614 2.042c1.035 1.041 1.553 2.298 1.553 3.77 0 .598-.098 1.174-.292 1.73A5.287 5.287 0 0 1 10 9.104l5.5 5.459-.917.916ZM5.854 9.895c1.125 0 2.083-.4 2.875-1.198a3.95 3.95 0 0 0 1.188-2.885 3.95 3.95 0 0 0-1.188-2.886C7.938 2.13 6.98 1.73 5.854 1.73c-1.139 0-2.107.4-2.906 1.198-.799.799-1.198 1.76-1.198 2.886 0 1.125.4 2.086 1.198 2.885.799.799 1.767 1.198 2.906 1.198Z"
        />
      </svg>
      <span class="flex-grow-1 text-start">Search...</span>
      <span [attr.aria-label]="'Open search dialog with ' + searchTitle">
        <eamx-kbd class="mr-1" size="xs">{{ searchLabel }}</eamx-kbd>
        <eamx-kbd size="xs">{{ searchKey }}</eamx-kbd>
      </span>
    </button>
  `,
  styles: [
    `
      button {
        cursor: pointer;
        font-size: 14px;
        background-color: var(--mat-sys-primary-container);
        box-shadow:
          0 4px 11px -2px rgba(37, 44, 97, 0.15),
          0 1px 3px 0 rgba(93, 100, 148, 0.2);
        min-width: 250px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KbarButtonComponent {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly isSearchDialogOpen = inject(IS_SEARCH_DIALOG_OPEN);

  // Set the values of the search label and title only on the client, because the label is user-agent specific.
  readonly APPLE_SEARCH_LABEL = `⌘`;
  readonly DEFAULT_SEARCH_LABEL = `ctrl`;

  searchLabel = this.isBrowser
    ? isApple
      ? this.APPLE_SEARCH_LABEL
      : this.DEFAULT_SEARCH_LABEL
    : '';
  searchTitle = this.isBrowser
    ? isApple
      ? `${COMMAND} ${SEARCH_TRIGGER_KEY}`
      : `${CONTROL} ${SEARCH_TRIGGER_KEY}`
    : '';
  searchKey = SEARCH_TRIGGER_KEY;

  toggleDialog(event: MouseEvent): void {
    event.stopPropagation();
    this.isSearchDialogOpen.update(isOpen => !isOpen);
  }
}

@Component({
  selector: 'eamx-kbar',
  imports: [NgTemplateOutlet, SearchDialogComponent],
  template: `
    @defer (when displaySearchDialog(); prefetch on idle) {
      @if (displaySearchDialog()) {
        <eamx-search-dialog (closeDialog)="closeSearchDialog()">
          @if (quickLinksTemplate()) {
            <ng-container [ngTemplateOutlet]="quickLinksTemplate()!" />
          }
        </eamx-search-dialog>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:keydown)': 'setSearchDialogVisibilityOnKeyPress($event)',
  },
})
export class KbarComponent implements OnInit {
  readonly quickLinksTemplate =
    contentChild<TemplateRef<unknown>>('quickLinks');

  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly displaySearchDialog = inject(IS_SEARCH_DIALOG_OPEN);

  ngOnInit(): void {
    this.closeSearchDialogOnNavigation();
  }

  closeSearchDialog() {
    this.displaySearchDialog.set(false);
  }

  protected setSearchDialogVisibilityOnKeyPress(event: KeyboardEvent): void {
    if (event.key === SEARCH_TRIGGER_KEY && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      this.displaySearchDialog.update(display => !display);
    }

    if (event.key === ESCAPE && this.displaySearchDialog()) {
      event.preventDefault();
      this.displaySearchDialog.set(false);
    }
  }

  private closeSearchDialogOnNavigation(): void {
    this.router.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.displaySearchDialog.set(false));
  }
}
