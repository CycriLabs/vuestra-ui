import {
  afterNextRender,
  DestroyRef,
  inject,
  Injectable,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, from, Observable, of, switchMap } from 'rxjs';
import { SearchResult } from './models';
import { COMMAND_CLIENT } from './providers';

@Injectable()
export class Search {
  private readonly router = inject(Router);
  private readonly commandClient = inject(COMMAND_CLIENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _searchQuery = signal('');
  private readonly _searchResults = signal<undefined | SearchResult[]>(
    undefined
  );

  readonly searchQuery = this._searchQuery.asReadonly();
  readonly searchResults = this._searchResults.asReadonly();

  private readonly searchResults$ = toObservable(this.searchQuery).pipe(
    switchMap(query => (query ? this.search(query) : of(undefined)))
  );

  constructor() {
    afterNextRender(() => {
      this.listenToSearchResults();
      this.resetSearchQueryOnNavigationEnd();
    });
  }

  updateSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  private search(query: string): Observable<SearchResult[]> {
    return from(
      this.commandClient.search({
        indexName: 'search',
        query,
      })
    );
  }

  private listenToSearchResults(): void {
    this.searchResults$.subscribe(response => {
      this._searchResults.set(response);
    });
  }

  private resetSearchQueryOnNavigationEnd(): void {
    this.router.events
      .pipe(
        takeUntilDestroyed(this.destroyRef),

        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => this.updateSearchQuery(''));
  }
}
