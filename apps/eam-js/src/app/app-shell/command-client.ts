import { computed, inject } from '@angular/core';
import {
  CommandClient,
  SearchParams,
  SearchResult,
} from '@eam-js/components/command-bar';
import {
  NavigationFacade,
  NavigationNode,
} from '@eam-js/components/navigation';
import { translate } from '@eam-js/core/i18n';

export class CustomCommandClient implements CommandClient {
  private readonly navigationFacade = inject(NavigationFacade);

  private readonly navigationNodes = computed(() =>
    this.calculateNavList([
      ...this.navigationFacade.hiddenNavNodes(),
      ...this.navigationFacade.topNavNodes(),
      ...this.navigationFacade.sideNavNodes(),
    ])
  );

  search(params: SearchParams): Promise<SearchResult[]> {
    return Promise.resolve(
      this.filterSearchResult(this.navigationNodes(), params)
    );
  }

  private filterSearchResult(result: SearchResult[], params: SearchParams) {
    return result.filter(
      node =>
        translate(node.title)
          .toLowerCase()
          .includes(params.query.toLowerCase()) ||
        translate(node.description)
          .toLowerCase()
          .includes(params.query.toLowerCase())
    );
  }

  private calculateNavList(nodes: NavigationNode[]): SearchResult[] {
    const result = [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (node.hidden) {
        continue;
      }

      if (!node.children?.length && node.url) {
        result.push(this.createSearchResult(node));
      } else {
        const childList = this.calculateNavList(node.children || []);
        if (childList.length) {
          result.push(...childList);
        }
      }
    }
    return result;
  }

  private createSearchResult(node: NavigationNode): SearchResult {
    return {
      id: `${node.id || Math.random()}`,
      type: 'document_search',
      title: node.title || '',
      description: node.tooltip || '',
      url: node.url || '',
    };
  }
}
