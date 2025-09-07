import { computed, inject, Injectable, signal } from '@angular/core';
import { LocationService } from './location.service';
import {
  CurrentNodes,
  NavigationData,
  NavigationNode,
  NavigationViews,
} from './models';
import { NAVIGATION_CLIENT } from './providers';

@Injectable()
export class NavigationService {
  private readonly navigationClient = inject(NAVIGATION_CLIENT);
  private readonly location = inject(LocationService);

  private readonly _loading = signal(true);
  readonly loading = this._loading.asReadonly();
  private readonly navigationData = signal<NavigationData>({});
  readonly navigationViews = this.navigationData.asReadonly();
  readonly currentNodes = computed(() => this.calculateCurrentNodes());

  constructor() {
    this.navigationClient
      .fetchNavigationData()
      .then(navigationData => this.navigationData.set(navigationData()))
      .catch(() => this.navigationData.set({}))
      .finally(() => this._loading.set(false));
  }

  private calculateCurrentNodes() {
    const navMap = this.computeUrlToNavNodesMap(this.navigationViews());
    const url = this.location.currentPath();
    return this.findSelectedNode(navMap, url);
  }

  private computeUrlToNavNodesMap(
    navigation: NavigationViews
  ): Map<string, CurrentNodes> {
    const navMap = new Map<string, CurrentNodes>();
    Object.keys(navigation).forEach((view: string) =>
      navigation[view].forEach((node: NavigationNode) =>
        this.walkNodes(view, navMap, node)
      )
    );
    return navMap;
  }

  private walkNodes(
    view: string,
    navMap: Map<string, CurrentNodes>,
    node: NavigationNode,
    ancestors: NavigationNode[] = []
  ): void {
    const nodes: NavigationNode[] = [node, ...ancestors];
    const url = node.url;
    this.normalizeNode(node);

    if (url) {
      const cleanedUrl = url;
      if (!navMap.has(cleanedUrl)) {
        navMap.set(cleanedUrl, {});
      }
      const navMapItem = navMap.get(cleanedUrl) as CurrentNodes;
      navMapItem[view] = { url, view, nodes };
    }

    if (node.children) {
      node.children.forEach((child: NavigationNode) =>
        this.walkNodes(view, navMap, child, nodes)
      );
    }
  }

  private normalizeNode(node: NavigationNode) {
    node.id = `${node.id || Math.random()}`;
    node.type = node.type || 'node';

    const title = node.title;
    const tooltip = node.tooltip;
    if (tooltip == null && title) {
      // add period if no trailing punctuation
      node.tooltip = title + (/[a-zA-Z0-9]$/.test(title) ? '.' : '');
    }
  }

  private findSelectedNode(
    navMap: Map<string, CurrentNodes>,
    url: string
  ): CurrentNodes {
    if (navMap.has(url)) {
      return navMap.get(url) as CurrentNodes;
    }

    const urlParts = url.split('/');
    if (urlParts.length > 1) {
      for (let i = urlParts.length - 1; i > 0; i--) {
        const urlPrefix = urlParts.slice(0, i).join('/');
        if (navMap.has(urlPrefix)) {
          return navMap.get(urlPrefix) as CurrentNodes;
        }
      }
    }

    return { '': { url, view: '', nodes: [] } };
  }
}
