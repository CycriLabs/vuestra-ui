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
import { Router } from '@angular/router';
import { WINDOW } from '@eam-js/core/common';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { fromEvent } from 'rxjs';
import { ClickOutside } from '../click-outside';
import { Icon } from '../icon';
import { KbdComponent } from '../kbd/kbd.component';
import { CommandSearchItem } from './command-search-item';
import { SearchResult } from './models';
import { Search } from './search.service';

@Component({
  selector: 'search-item',
  imports: [Icon, TranslocoDirective],
  template: `
    <a *transloco="let t" class="flex items-center justify-between gap-2">
      <eamx-icon>{{ result().type }}</eamx-icon>

      <div class="flex flex-col">
        <span class="eamx-text-base eamx-text-bold text-primary">
          {{ t(result().title) }}
        </span>
        <span class="eamx-text-muted-xs">
          {{ t(result().description) }}
        </span>
      </div>

      <div class="grow"></div>

      <eamx-icon>chevron_right</eamx-icon>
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
    ClickOutside,
    Icon,
    KbdComponent,
    TranslocoDirective,
    CommandSearchItem,
    SearchItem,
  ],
  template: `
    <ng-container *transloco="let t">
      <dialog #searchDialog class="m-auto h-full p-8">
        <div
          class="search-container flex h-full flex-col"
          (clickOutside)="onCloseDialog()"
        >
          <div class="search-bar flex items-center gap-2 px-3">
            <label
              class="flex items-center"
              for="search-input"
              id="search-label"
            >
              <eamx-icon>search</eamx-icon>
            </label>
            <input
              #searchInput
              autocomplete="off"
              class="search-input h-full grow"
              id="search-input"
              maxlength="64"
              placeholder="What are you looking for?"
              type="search"
              [value]="searchQuery()"
              (keyup)="updateSearchQuery(searchInput.value)"
            />

            <button
              class="clear-search-button flex border-0"
              title="Clear the query"
              type="reset"
              [class.hidden]="!searchQuery()"
              (click)="clearInput()"
            >
              <eamx-icon>close_small</eamx-icon>
            </button>

            <eamx-kbd class="flex" size="xs" (click)="onCloseDialog()">
              ESC
            </eamx-kbd>
          </div>

          <div class="flex grow overflow-hidden">
            @if (searchResults() && searchResults()!.length > 0) {
              <div class="w-1/2 overflow-y-auto">
                <ul class="search-results">
                  @for (result of searchResults(); track result.id) {
                    <li class="p-2" commandSearchItem [item]="result">
                      <search-item [result]="result" />
                    </li>
                  }
                </ul>
              </div>
              <div class="preview-panel w-1/2 overflow-y-auto p-2">
                {{ t(selectedItem()?.description ?? '') }}
              </div>
            } @else {
              @if (searchResults() === undefined) {
                <ng-content />
              } @else if (searchResults()?.length === 0) {
                <div class="flex grow flex-col justify-center p-3 text-center">
                  <svg
                    class="eamx-text-muted mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 20 20"
                    [style.height.px]="40"
                  >
                    <path
                      d="M15.5 4.8c2 3 1.7 7-1 9.7h0l4.3 4.3-4.3-4.3a7.8 7.8 0 01-9.8 1m-2.2-2.2A7.8 7.8 0 0113.2 2.4M2 18L18 2"
                    />
                  </svg>
                  <h2 class="eamx-h5 text-on-muted">
                    No results for <strong>“{{ searchQuery() }}“</strong>.
                  </h2>
                </div>
              }
            }
          </div>

          <footer class="search-footer flex items-center gap-3 p-3">
            <div class="flex items-center gap-1">
              <eamx-kbd size="sm">↵</eamx-kbd>
              <span>to select</span>
            </div>

            <div class="flex items-center gap-1">
              <div class="flex">
                <eamx-kbd class="mr-1" size="sm">↓</eamx-kbd>
                <eamx-kbd size="sm">↑</eamx-kbd>
              </div>
              <span>to navigate</span>
            </div>

            <div class="flex items-center gap-1">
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
export class SearchDialog {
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
