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

  navigationNodes$ = combineLatest([this.#navigationFacade.sideNavNodes$]).pipe(
    map(([sideNavNodes]) => this.#calculateNavList([...sideNavNodes]))
  );

  search(params: SearchParams): Promise<SearchResult[]> {
    return lastValueFrom(
      this.navigationNodes$.pipe(
        map(nodes => {
          return nodes.filter(node => {
            return node.title
              .toLowerCase()
              .includes(params.query.toLowerCase());
          });
        })
      )
    );
  }

  #calculateNavList(data: NavigationNode[], group?: string): SearchResult[] {
    const result = [];
    for (let i = 0; i < data.length; i++) {
      const node = data[i];
      if (node.hidden) {
        continue;
      }

      if (!node.children?.length && node.url) {
        result.push({
          type: 'navigation',
          title: node.title || '',
          description: node.tooltip || '',
          group,
          url: node.url,
        });
      } else {
        const childList = this.#calculateNavList(
          node.children || [],
          node.title
        );
        if (childList.length) {
          result.push(...childList);
        }
      }
    }
    return result;
  }
}
