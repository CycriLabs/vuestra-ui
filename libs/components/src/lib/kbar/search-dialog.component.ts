import { ActiveDescendantKeyManager } from '@angular/cdk/a11y';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  Injector,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { WINDOW_TOKEN } from '@eam-js/core';
import { fromEvent } from 'rxjs';
import { ClickOutsideDirective } from '../click-outside';
import { KbdComponent } from '../kbd/kbd.component';
import { CommandSearchItemDirective } from './command-search-item.directive';
import { SearchResult } from './models';
import { Search } from './search.service';

@Component({
  imports: [ClickOutsideDirective, KbdComponent, CommandSearchItemDirective],
  selector: 'eamx-search-dialog',
  template: `
    <dialog #searchDialog class="h-100">
      <div
        class="d-flex flex-column h-100 search-container"
        (clickOutside)="onCloseDialog()"
      >
        <div class="d-flex align-items-center px-3 gap-2 search-bar">
          <label
            for="search-input"
            id="search-label"
            class="d-flex align-items-center"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <path
                d="M14.386 14.386l4.0877 4.0877-4.0877-4.0877c-2.9418 2.9419-7.7115 2.9419-10.6533 0-2.9419-2.9418-2.9419-7.7115 0-10.6533 2.9418-2.9419 7.7115-2.9419 10.6533 0 2.9419 2.9418 2.9419 7.7115 0 10.6533z"
                stroke="currentColor"
                fill="none"
                fill-rule="evenodd"
                stroke-linecap="round"
                stroke-linejoin="round"
              ></path>
            </svg>
          </label>
          <input
            #searchInput
            class="flex-grow-1 h-100 search-input"
            id="search-input"
            autocomplete="off"
            placeholder="What are you looking for?"
            maxlength="64"
            type="search"
            [value]="searchQuery()"
            (keyup)="updateSearchQuery(searchInput.value)"
          />
          <button
            class="d-flex border-0 clear-search-button"
            [class.d-none]="!searchQuery()"
            type="reset"
            title="Clear the query"
            (click)="clearInput()"
          >
            <svg viewBox="0 0 14 14" style="height: 8px">
              <path
                d="M8.41,7l5.3-5.29A1,1,0,1,0,12.29.29L7,5.59,1.71.29A1,1,0,0,0,.29,1.71L5.59,7,.29,12.29a1,1,0,0,0,0,1.42,1,1,0,0,0,1.42,0L7,8.41l5.29,5.3a1,1,0,0,0,1.42,0,1,1,0,0,0,0-1.42Z"
                stroke="currentColor"
                fill="none"
              ></path>
            </svg>
          </button>
          <eamx-kbd class="d-flex" size="xs" (click)="onCloseDialog()">
            ESC
          </eamx-kbd>
        </div>

        <div class="d-flex flex-grow-1 overflow-hidden">
          @if (searchResults() && searchResults()!.length > 0) {
            <div class="position-relative overflow-y-auto w-50">
              <ul class="search-results">
                @for (result of searchResults(); track result.title) {
                  <li commandSearchItem [item]="result" class="p-2">
                    <a class="d-flex justify-content-between px-2">
                      <div class="d-flex">
                        <div style="height: 24px" class="mr-2">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke="currentColor"
                            stroke-width="2"
                            class="d-block h-100"
                          >
                            <path
                              d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"
                            ></path>
                            <polyline points="13 2 13 9 20 9"></polyline>
                          </svg>
                        </div>

                        <div class="d-flex flex-column">
                          <span class="mat-body-strong mat-text-primary">
                            {{ result.title }}
                          </span>
                          <span class="text-small text-muted">
                            {{ result.description }}
                          </span>
                        </div>
                      </div>

                      <div style="height: 24px">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          class="d-block h-100"
                        >
                          <polyline points="9 10 4 15 9 20"></polyline>
                          <path d="M20 4v7a4 4 0 0 1-4 4H4"></path>
                        </svg>
                      </div>
                    </a>
                  </li>
                }
              </ul>
            </div>
            <div
              class="position-relative overflow-y-auto w-50 preview-panel p-2"
            >
              {{ selectedItem()?.description }}
            </div>
          } @else {
            @if (searchResults() === undefined) {
              <ng-content></ng-content>
            } @else if (searchResults()?.length === 0) {
              <div
                class="d-flex flex-column justify-content-center text-center flex-grow-1 p-3"
              >
                <svg
                  viewBox="0 0 20 20"
                  stroke="currentColor"
                  fill="none"
                  class="mb-3 text-muted"
                  style="height: 40px"
                >
                  <path
                    d="M15.5 4.8c2 3 1.7 7-1 9.7h0l4.3 4.3-4.3-4.3a7.8 7.8 0 01-9.8 1m-2.2-2.2A7.8 7.8 0 0113.2 2.4M2 18L18 2"
                  ></path>
                </svg>
                <h2 class="mat-h2">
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
              <eamx-kbd size="sm" class="mr-1">↓</eamx-kbd>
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
      background-color: var(--mat-sys-surface);
      border-radius: var(--mat-sys-corner-medium);
      box-shadow: var(--mat-sys-level3);
      width: 750px;
      max-width: 90vw;

      .search-bar {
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
        background-color: rgba(245, 245, 250, 0.6);
      }

      .search-footer {
        border-top: 1px solid var(--mat-sys-outline-variant);
        font-size: 14px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchDialogComponent {
  closeDialog = output();

  dialog = viewChild.required<ElementRef<HTMLDialogElement>>('searchDialog');
  searchInput = viewChild.required<ElementRef<HTMLInputElement>>('searchInput');
  items = viewChildren(CommandSearchItemDirective);

  readonly #window = inject(WINDOW_TOKEN);
  readonly #router = inject(Router);
  readonly #search = inject(Search);
  readonly #injector = inject(Injector);

  readonly #keyManager = new ActiveDescendantKeyManager(
    this.items,
    this.#injector
  ).withWrap();

  searchQuery = this.#search.searchQuery;
  searchResults = this.#search.searchResults;
  selectedItem = signal<SearchResult | null>(null);

  constructor() {
    effect(() => {
      this.items();
      afterNextRender(
        {
          write: () => this.#keyManager.setFirstItemActive(),
        },
        { injector: this.#injector }
      );
    });

    this.#keyManager.change.pipe(takeUntilDestroyed()).subscribe(() => {
      this.selectedItem.set(this.#keyManager.activeItem?.item() ?? null);
      this.#keyManager.activeItem?.scrollIntoView();
    });

    afterNextRender({
      write: () => {
        if (!this.dialog().nativeElement.open) {
          this.dialog().nativeElement.showModal?.();
        }
      },
    });

    fromEvent<KeyboardEvent>(this.#window, 'keydown')
      .pipe(takeUntilDestroyed())
      .subscribe(event => {
        if (event.key === 'Enter') {
          this.#navigateToTheActiveItem();
        } else {
          this.#keyManager.onKeydown(event);
        }
      });
  }

  updateSearchQuery(query: string) {
    this.#search.updateSearchQuery(query);
  }

  clearInput() {
    this.updateSearchQuery('');
    this.searchInput().nativeElement.focus();
  }

  onCloseDialog() {
    this.dialog().nativeElement.close();
    this.closeDialog.emit();
  }

  #navigateToTheActiveItem(): void {
    const activeItemLink: string | undefined =
      this.#keyManager.activeItem?.item()?.url;

    if (!activeItemLink) {
      return;
    }

    this.#router.navigateByUrl(activeItemLink);
    this.closeDialog.emit();
  }
}
