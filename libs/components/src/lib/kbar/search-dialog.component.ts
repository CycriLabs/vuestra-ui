import { ActiveDescendantKeyManager } from '@angular/cdk/a11y';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { WINDOW } from '@eam-js/core/common';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { fromEvent } from 'rxjs';
import { ClickOutside } from '../click-outside';
import { KbdComponent } from '../kbd/kbd.component';
import { CommandSearchItem } from './command-search-item';
import { SearchResult } from './models';
import { Search } from './search.service';

@Component({
  selector: 'search-item',
  imports: [MatIcon, TranslocoDirective],
  template: `
    <a
      *transloco="let t"
      class="d-flex justify-content-between align-items-center gap-2"
    >
      <mat-icon>{{ result().type }}</mat-icon>

      <div class="d-flex flex-column">
        <span class="mat-body-strong mat-text-primary">
          {{ t(result().title) }}
        </span>
        <span class="text-small text-muted">
          {{ t(result().description) }}
        </span>
      </div>

      <div class="flex-grow-1"></div>

      <mat-icon>chevron_right</mat-icon>
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchItem {
  readonly result = input.required<SearchResult>();
}

@Component({
  selector: 'eamx-search-dialog',
  imports: [
    MatIcon,
    ClickOutside,
    KbdComponent,
    TranslocoDirective,
    CommandSearchItem,
    SearchItem,
  ],
  template: `
    <ng-container *transloco="let t">
      <dialog #searchDialog class="h-100">
        <div
          class="d-flex flex-column h-100 search-container"
          (clickOutside)="onCloseDialog()"
        >
          <div class="d-flex align-items-center px-3 gap-2 search-bar">
            <label
              class="d-flex align-items-center"
              for="search-input"
              id="search-label"
            >
              <mat-icon>search</mat-icon>
            </label>
            <input
              #searchInput
              autocomplete="off"
              class="flex-grow-1 h-100 search-input"
              id="search-input"
              maxlength="64"
              placeholder="What are you looking for?"
              type="search"
              [value]="searchQuery()"
              (keyup)="updateSearchQuery(searchInput.value)"
            />

            <button
              class="d-flex border-0 clear-search-button"
              title="Clear the query"
              type="reset"
              [class.d-none]="!searchQuery()"
              (click)="clearInput()"
            >
              <mat-icon>close_small</mat-icon>
            </button>

            <eamx-kbd class="d-flex" size="xs" (click)="onCloseDialog()">
              ESC
            </eamx-kbd>
          </div>

          <div class="d-flex flex-grow-1 overflow-hidden">
            @if (searchResults() && searchResults()!.length > 0) {
              <div class="position-relative overflow-y-auto w-50">
                <ul class="search-results">
                  @for (result of searchResults(); track result.id) {
                    <li class="p-2" commandSearchItem [item]="result">
                      <search-item [result]="result" />
                    </li>
                  }
                </ul>
              </div>
              <div
                class="position-relative overflow-y-auto w-50 preview-panel p-2"
              >
                {{ t(selectedItem()?.description ?? '') }}
              </div>
            } @else {
              @if (searchResults() === undefined) {
                <ng-content />
              } @else if (searchResults()?.length === 0) {
                <div
                  class="d-flex flex-column justify-content-center text-center flex-grow-1 p-3"
                >
                  <svg
                    class="mb-3 text-muted"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 20 20"
                    [style.height.px]="40"
                  >
                    <path
                      d="M15.5 4.8c2 3 1.7 7-1 9.7h0l4.3 4.3-4.3-4.3a7.8 7.8 0 01-9.8 1m-2.2-2.2A7.8 7.8 0 0113.2 2.4M2 18L18 2"
                    />
                  </svg>
                  <h2 class="mat-h2 mat-text-default">
                    No results for <strong>“{{ searchQuery() }}“</strong>.
                  </h2>
                </div>
              }
            }
          </div>

          <footer
            class="d-flex align-items-center p-3 gap-3 border-top-1 search-footer"
          >
            <div class="d-flex align-items-center gap-1">
              <eamx-kbd size="sm">↵</eamx-kbd>
              <span>to select</span>
            </div>

            <div class="d-flex align-items-center gap-1">
              <div class="d-flex">
                <eamx-kbd class="mr-1" size="sm">↓</eamx-kbd>
                <eamx-kbd size="sm">↑</eamx-kbd>
              </div>
              <span>to navigate</span>
            </div>

            <div class="d-flex align-items-center gap-1">
              <eamx-kbd size="sm">ESC</eamx-kbd>
              <span>to close</span>
            </div>
          </footer>
        </div>
      </dialog>
    </ng-container>
  `,
  styles: `
    dialog {
      background-color: transparent;
      border: none;
      padding-block-end: 3rem;

      &::backdrop {
        backdrop-filter: blur(5px);
      }
    }

    .search-container {
      background-color: var(--mat-sys-background);
      border-radius: var(--mat-sys-corner-medium);
      box-shadow: var(--mat-sys-level3);
      width: 750px;
      max-width: 90vw;

      .search-bar {
        color: var(--mat-sys-on-surface);
        min-height: 56px;

        input[type='search']::-webkit-search-cancel-button,
        input[type='search']::-webkit-search-decoration,
        input[type='search']::-webkit-search-results-button,
        input[type='search']::-webkit-search-results-decoration {
          display: none;
        }

        .search-input {
          background-color: transparent;
          border: none;
          color: var(--mat-sys-on-surface);
          font-size: 16px;
          outline: none;
          width: 100%;
        }

        .clear-search-button {
          background: none;
          color: var(--mat-sys-on-surface);
          cursor: pointer;
        }
      }

      .search-results {
        margin: 0;
        list-style: none;
        padding-inline-start: 0;

        .active {
          background-color: var(--mat-sys-primary-container);
        }
      }

      .preview-panel {
        box-shadow:
          inset 1px 1px 2px hsla(230, 6%, 60%, 0.24),
          inset 2px 2px 8px hsla(230, 6%, 60%, 0.1);
        background-color: var(--mat-sys-surface);
        color: var(--mat-sys-on-surface);
      }

      .search-footer {
        border-top: 1px solid var(--mat-sys-outline-variant);
        color: var(--mat-sys-on-background);
        font-size: 14px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchDialogComponent {
  readonly closeDialog = output();

  private readonly window = inject(WINDOW);
  private readonly router = inject(Router);
  private readonly search = inject(Search);
  private readonly injector = inject(Injector);

  private readonly dialog =
    viewChild.required<ElementRef<HTMLDialogElement>>('searchDialog');
  private readonly searchInput =
    viewChild.required<ElementRef<HTMLInputElement>>('searchInput');
  private readonly items = viewChildren(CommandSearchItem);

  private readonly keyManager = new ActiveDescendantKeyManager(
    this.items,
    this.injector
  ).withWrap();

  protected readonly searchQuery = this.search.searchQuery;
  protected readonly searchResults = this.search.searchResults;
  protected readonly selectedItem = signal<SearchResult | null>(null);

  constructor() {
    effect(() => {
      this.items();
      afterNextRender(
        {
          write: () => this.keyManager.setFirstItemActive(),
        },
        { injector: this.injector }
      );
    });

    this.keyManager.change.pipe(takeUntilDestroyed()).subscribe(() => {
      this.selectedItem.set(this.keyManager.activeItem?.item() ?? null);
      this.keyManager.activeItem?.scrollIntoView();
    });

    afterNextRender({
      write: () => {
        if (!this.dialog().nativeElement.open) {
          this.dialog().nativeElement.showModal?.();
        }
      },
    });

    fromEvent<KeyboardEvent>(this.window, 'keydown')
      .pipe(takeUntilDestroyed())
      .subscribe(event => {
        if (event.key === 'Enter') {
          this.navigateToTheActiveItem();
        } else {
          this.keyManager.onKeydown(event);
        }
      });
  }

  updateSearchQuery(query: string) {
    this.search.updateSearchQuery(query);
  }

  clearInput() {
    this.updateSearchQuery('');
    this.searchInput().nativeElement.focus();
  }

  onCloseDialog() {
    this.dialog().nativeElement.close();
    this.closeDialog.emit();
  }

  private navigateToTheActiveItem(): void {
    const activeItemLink: string | undefined =
      this.keyManager.activeItem?.item()?.url;

    if (!activeItemLink) {
      return;
    }

    this.router.navigateByUrl(activeItemLink);
    this.closeDialog.emit();
  }
}
