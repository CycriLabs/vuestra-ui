import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
import { TranslocoDirective } from '@eam-js/core/i18n';
import { filter, map } from 'rxjs';

interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  selector: 'eamx-breadcrumb',
  imports: [RouterLink, TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <ol class="eamx-breadcrumb eamx-text-xs">
        @for (breadcrumb of breadcrumbs(); track $index) {
          <li
            class="eamx-breadcrumb-item"
            [class]="{ 'eamx-breadcrumb-active': $last }"
          >
            <a [routerLink]="breadcrumb.url">{{ t(breadcrumb.label) }}</a>
          </li>
        }
      </ol>
    </ng-container>
  `,
  styles: [
    `
      .eamx-breadcrumb {
        display: flex;
        flex-wrap: wrap;
        list-style: none;
        margin: 0;
        padding: 0;

        & > li a {
          color: inherit;
        }

        .eamx-breadcrumb-item + .eamx-breadcrumb-item {
          padding-left: 0.5rem;
        }

        .eamx-breadcrumb-item + .eamx-breadcrumb-item::before {
          display: inline-block;
          padding-right: 0.5rem;
          content: '/';
        }

        .eamx-breadcrumb-active > a {
          font-weight: 600;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent {
  readonly rootLabel = input('home');

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);

  private readonly rootRoute = toSignal(
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => this.activatedRoute)
    ),
    {
      // This is the initial value, it will be used until the first NavigationEnd event
      // is emitted, after that the value will be updated with each NavigationEnd.
      // In addition, if a breadcrumb is rendered after the router events are finished,
      // the initial value will be used as well.
      initialValue: this.activatedRoute,
      // This must always return false to have a recalculation on each event,
      // otherwise the breadcrumbs would not update on navigation in child routers
      equal: () => false,
    }
  );

  protected readonly breadcrumbs = computed(() =>
    this.setupBreadcrumbs(this.rootRoute().root)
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
    // TODO: handle route parameters, perhaps this can be improved
    route.snapshot.paramMap.keys.forEach(key => {
      breadcrumb.url = breadcrumb.url.replace(
        `:${key}`,
        route.snapshot.paramMap.get(key) ?? `:${key}`
      );
    });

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
