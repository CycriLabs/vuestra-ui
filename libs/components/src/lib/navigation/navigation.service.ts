import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, InjectionToken, signal } from '@angular/core';
import { indicate } from '@eam-js/utilities/rxjs';
import {
  AsyncSubject,
  combineLatest,
  connectable,
  map,
  Observable,
  ReplaySubject,
} from 'rxjs';
import { LocationService } from './location.service';
import {
  CurrentNodes,
  NavigationNode,
  NavigationResponse,
  NavigationViews,
} from './navigation.model';

export const DEFAULT_NAVIGATION_PATH = 'assets/navigation.json';
export const NAVIGATION_PATH = new InjectionToken<string>(
  '[@eam-js/components/navigation] NavigationPath',
  {
    providedIn: 'root',
    factory: () => DEFAULT_NAVIGATION_PATH,
  }
);

@Injectable({ providedIn: 'root' })
export class NavigationService {
  navigationViews$: Observable<NavigationViews>;
  currentNodes$: Observable<CurrentNodes>;
  #loading = signal(false);

  constructor(
    private readonly http: HttpClient,
    private readonly location: LocationService,
    @Inject(NAVIGATION_PATH) private readonly navigationPath: string
  ) {
    const navigationInfo = this.fetchNavigationInfo();
    this.navigationViews$ = this.getNavigationViews(navigationInfo);
    this.currentNodes$ = this.getCurrentNodes(this.navigationViews$);
  }

  private fetchNavigationInfo(): Observable<NavigationResponse> {
    const navigationInfoSource = this.http
      .get<NavigationResponse>(this.navigationPath)
      .pipe(indicate(loading => this.#loading.set(loading)));
    const navigationInfo = connectable(navigationInfoSource, {
      connector: () => new AsyncSubject(),
      resetOnDisconnect: false,
    });
    navigationInfo.connect();
    return navigationInfo;
  }

  private getNavigationViews(
    navigationInfo: Observable<NavigationResponse>
  ): Observable<NavigationViews> {
    const navigationViewsSource = navigationInfo.pipe(
      map(response => this.removeHiddenViews(response))
    );
    const navigationViews = connectable(navigationViewsSource, {
      connector: () => new AsyncSubject(),
      resetOnDisconnect: false,
    });
    navigationViews.connect();
    return navigationViews;
  }

  private removeHiddenViews(response: NavigationResponse) {
    const views = Object.assign({}, response);
    Object.keys(views).forEach(key => {
      if (key[0] === '_') {
        delete views[key];
      }
    });
    return views as NavigationViews;
  }

  private getCurrentNodes(
    navigationViews: Observable<NavigationViews>
  ): Observable<CurrentNodes> {
    const currentNodesSource = combineLatest({
      navMap: navigationViews.pipe(
        map(views => this.computeUrlToNavNodesMap(views))
      ),
      url: this.location.currentPath,
    }).pipe(map(({ url, navMap }) => this.findSelectedNode(navMap, url)));
    const currentNodes = connectable(currentNodesSource, {
      connector: () => new ReplaySubject(1),
    });
    currentNodes.connect();
    return currentNodes;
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
    const url: string | undefined = node.url;
    this.normalizeNode(node);

    if (url) {
      const cleanedUrl = url;
      if (!navMap.has(cleanedUrl)) {
        navMap.set(cleanedUrl, {});
      }
      const navMapItem = navMap.get(cleanedUrl)!;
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
      return navMap.get(url)!;
    }

    const urlParts = url.split('/');
    if (urlParts.length > 1) {
      for (let i = urlParts.length - 1; i > 0; i--) {
        const urlPrefix = urlParts.slice(0, i).join('/');
        if (navMap.has(urlPrefix)) {
          return navMap.get(urlPrefix)!;
        }
      }
    }

    return { '': { url, view: '', nodes: [] } };
  }

  get loading() {
    return this.#loading.asReadonly();
  }
}
