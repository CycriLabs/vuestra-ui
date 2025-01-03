import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
} from '@angular/router';
import { filter, map } from 'rxjs';

interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  imports: [RouterLink, NgClass],
  selector: 'eamx-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent {
  rootLabel = input('Home');

  #router = inject(Router);
  #activatedRoute = inject(ActivatedRoute);

  breadcrumbs = toSignal(
    this.#router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.setupBreadcrumbs(this.#activatedRoute.root))
    )
  );

  private setupBreadcrumbs(activatedRoute: ActivatedRoute): Breadcrumb[] {
    const rootBreadcrumb = this.getRootBreadcrumb();
    return this.buildBreadcrumb(activatedRoute, rootBreadcrumb.url, [
      rootBreadcrumb,
    ]);
  }

  private getRootBreadcrumb(): Breadcrumb {
    return {
      label: this.rootLabel(),
      url: '',
    };
  }

  private buildBreadcrumb(
    route: ActivatedRoute,
    url = '',
    breadcrumbs: Breadcrumb[] = []
  ): Breadcrumb[] {
    const label =
      typeof route.routeConfig?.title === 'string'
        ? route.routeConfig.title
        : '';
    const path = route.routeConfig ? route.routeConfig.path : '';
    const breadcrumb = {
      label,
      url: `${url}${path}/`,
    };
    const newBreadcrumbs = label ? [...breadcrumbs, breadcrumb] : breadcrumbs;

    if (route.firstChild) {
      return this.buildBreadcrumb(
        route.firstChild,
        breadcrumb.url,
        newBreadcrumbs
      );
    }
    return newBreadcrumbs;
  }
}
