import { afterNextRender, inject, Injectable, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, from, Observable, of, switchMap } from 'rxjs';
import { SearchResult } from './models';
import { COMMAND_CLIENT } from './providers';

@Injectable()
export class Search {
  readonly #router = inject(Router);
  readonly #commandClient = inject(COMMAND_CLIENT);

  readonly #searchQuery = signal('');
  readonly #searchResults = signal<undefined | SearchResult[]>(undefined);

  searchQuery = this.#searchQuery.asReadonly();
  searchResults = this.#searchResults.asReadonly();

  searchResults$ = toObservable(this.searchQuery).pipe(
    switchMap(query => (query ? this.#search(query) : of(undefined)))
  );

  constructor() {
    afterNextRender(() => {
      this.listenToSearchResults();
      this.resetSearchQueryOnNavigationEnd();
    });
  }

  updateSearchQuery(query: string): void {
    this.#searchQuery.set(query);
  }

  #search(query: string): Observable<SearchResult[]> {
    return from(
      this.#commandClient.search({
        indexName: 'search',
        query,
      })
    );
  }

  private listenToSearchResults(): void {
    this.searchResults$.subscribe((response: SearchResult[] | undefined) => {
      this.#searchResults.set(response);
    });
  }

  private resetSearchQueryOnNavigationEnd(): void {
    this.#router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.updateSearchQuery(''));
  }
}
