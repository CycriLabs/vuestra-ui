import { inject } from '@angular/core';
import {
  CommandClient,
  SearchParams,
  SearchResult,
} from '@eam-js/components/kbar';
import {
  NavigationFacade,
  NavigationNode,
} from '@eam-js/components/navigation';
import { combineLatest, lastValueFrom, map } from 'rxjs';

export class CustomCommandClient implements CommandClient {
  readonly #navigationFacade = inject(NavigationFacade);

  navigationNodes$ = combineLatest([
    this.#navigationFacade.topNavNodes$,
    this.#navigationFacade.sideNavNodes$,
  ]).pipe(
    map(([topNavNodes, sideNavNodes]) =>
      this.#calculateNavList([...topNavNodes, ...sideNavNodes])
    )
  );

  search(params: SearchParams): Promise<SearchResult[]> {
    return lastValueFrom(
      this.navigationNodes$.pipe(
        map(nodes =>
          nodes.filter(node =>
            node.title.toLowerCase().includes(params.query.toLowerCase())
          )
        )
      )
    );
  }

  #calculateNavList(nodes: NavigationNode[]): SearchResult[] {
    const result = [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (node.hidden) {
        continue;
      }

      if (!node.children?.length && node.url) {
        result.push(this.#createSearchResult(node));
      } else {
        const childList = this.#calculateNavList(node.children || []);
        if (childList.length) {
          result.push(...childList);
        }
      }
    }
    return result;
  }

  #createSearchResult(node: NavigationNode): SearchResult {
    return {
      id: `${node.id || Math.random()}`,
      type: 'navigation',
      title: node.title || '',
      description: node.tooltip || '',
      url: node.url || '',
    };
  }
}
