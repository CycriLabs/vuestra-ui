import { computed, inject } from '@angular/core';
import {
  CommandClient,
  CommandItem,
  CommandQuery,
} from '@vuestra/components/command-bar';
import {
  NavigationFacade,
  NavigationNode,
} from '@vuestra/components/navigation';
import { translate } from '@vuestra/core/i18n';

export class CustomCommandClient implements CommandClient {
  private readonly navigationFacade = inject(NavigationFacade);

  private readonly navigationNodes = computed(() =>
    this.calculateNavList([
      ...this.navigationFacade.hiddenNavNodes(),
      ...this.navigationFacade.topNavNodes(),
      ...this.navigationFacade.sideNavNodes(),
    ])
  );

  search(params: CommandQuery): Promise<CommandItem[]> {
    return Promise.resolve(this.filterItems(this.navigationNodes(), params));
  }

  private filterItems(result: CommandItem[], params: CommandQuery) {
    return result.filter(
      node =>
        translate(node.title)
          .toLowerCase()
          .includes(params.query.toLowerCase()) ||
        translate(node.description ?? '')
          .toLowerCase()
          .includes(params.query.toLowerCase())
    );
  }

  private calculateNavList(nodes: NavigationNode[]): CommandItem[] {
    const result = [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (node.hidden) {
        continue;
      }

      if (!node.children?.length && node.url) {
        result.push(this.createItem(node));
      } else {
        const childList = this.calculateNavList(node.children || []);
        if (childList.length) {
          result.push(...childList);
        }
      }
    }
    return result;
  }

  private createItem(node: NavigationNode): CommandItem {
    return {
      id: `${node.id || Math.random()}`,
      icon: 'document_search',
      title: node.title || '',
      description: node.tooltip || '',
      url: node.url || '',
    };
  }
}
