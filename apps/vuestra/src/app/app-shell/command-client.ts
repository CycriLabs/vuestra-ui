import { computed, inject } from '@angular/core';
import {
  COMMAND_MODE,
  CommandClient,
  CommandItem,
  CommandQuery,
  CommandRegistry,
  filterCommands,
  translateCommandText,
} from '@vuestra/components/command-bar';
import {
  NavigationFacade,
  NavigationNode,
} from '@vuestra/components/navigation';
import { TranslocoService } from '@vuestra/core/i18n';

/**
 * The default mode of the command bar: the entries of the current view, the
 * pages of the navigation and the commands (`>`), all in the browser.
 */
export class CustomCommandClient implements CommandClient {
  private readonly navigationFacade = inject(NavigationFacade);
  private readonly registry = inject(CommandRegistry);
  private readonly transloco = inject(TranslocoService);

  private readonly navigationNodes = computed(() =>
    this.calculateNavList([
      ...this.navigationFacade.hiddenNavNodes(),
      ...this.navigationFacade.topNavNodes(),
      ...this.navigationFacade.sideNavNodes(),
    ])
  );

  search({ query }: CommandQuery): Promise<CommandItem[]> {
    const items = [
      ...this.registry.items(),
      ...this.navigationNodes(),
      ...this.registry.items(COMMAND_MODE.commands),
    ];
    return Promise.resolve(
      filterCommands(items, query, text =>
        translateCommandText(this.transloco, text)
      )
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
      group: 'commandBar.groups.pages',
      url: node.url || '',
    };
  }
}
