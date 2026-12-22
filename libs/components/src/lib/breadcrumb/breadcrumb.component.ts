import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
} from '@angular/router';
import { TranslocoService } from '@vuestra/core/i18n';
import { filter, map } from 'rxjs';
import { BreadcrumbLabels } from './breadcrumb-labels';

interface Breadcrumb {
  label: string;
  url: string;
  /** Shown as given instead of being translated. */
  raw?: boolean;
}

/** A translation key like `projects.viewProject`, not a plain title. */
const TRANSLATION_KEY = /^[\w-]+(\.[\w-]+)+$/;

@Component({
  selector: 'vx-breadcrumb',
  imports: [RouterLink],
  template: `
    <nav aria-label="Breadcrumb">
      <ol class="vx-breadcrumb text-sm">
        @for (breadcrumb of breadcrumbs(); track $index) {
          <li
            class="vx-breadcrumb-item"
            [class]="{ 'vx-breadcrumb-active': $last }"
          >
            <a
              [attr.aria-current]="$last ? 'page' : null"
              [routerLink]="breadcrumb.url"
              >{{ breadcrumb.label }}</a
            >
          </li>
        }
      </ol>
    </nav>
  `,
  styles: [
    `
      .vx-breadcrumb {
        display: flex;
        flex-wrap: wrap;
        list-style: none;
        margin: 0;
        padding: 0;

        & > li {
          color: var(--muted-foreground);
        }

        & > li a {
          color: inherit;
        }

        .vx-breadcrumb-item + .vx-breadcrumb-item {
          padding-left: 0.5rem;
        }

        .vx-breadcrumb-item + .vx-breadcrumb-item::before {
          display: inline-block;
          padding-right: 0.5rem;
          content: '/';
        }

        .vx-breadcrumb-active {
          color: var(--foreground);
          font-weight: 500;
        }
      }
    `,
  ],
})
export class BreadcrumbComponent {
  readonly rootLabel = input('home');

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  private readonly labels = inject(BreadcrumbLabels);
  /**
   * Changes when a language or a lazy scope is loaded, since the labels of a
   * feature come from its scope and the breadcrumb lives outside of it.
   */
  private readonly translations = toSignal(
    this.transloco.events$.pipe(
      filter(
        event =>
          event.type === 'translationLoadSuccess' ||
          event.type === 'langChanged'
      )
    ),
    { equal: () => false }
  );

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

  protected readonly breadcrumbs = computed(() => {
    this.translations();
    return this.setupBreadcrumbs(this.rootRoute().root)
      .map(breadcrumb => ({
        ...breadcrumb,
        label: breadcrumb.raw
          ? breadcrumb.label
          : this.translateLabel(breadcrumb.label),
      }))
      .filter(breadcrumb => breadcrumb.label);
  });

  /**
   * The translated label, empty while its lazy scope is still loading:
   * transloco returns the key itself then.
   */
  private translateLabel(key: string): string {
    const label = this.transloco.translate(key);
    return label === key && TRANSLATION_KEY.test(key) ? '' : label;
  }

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
    const override = this.labels.labelOf(route.routeConfig);
    const label =
      override ??
      (typeof route.routeConfig?.title === 'string'
        ? route.routeConfig.title
        : '');
    const path = route.routeConfig ? route.routeConfig.path : '';
    const breadcrumb: Breadcrumb = {
      label,
      url: `${url}${path}/`,
      raw: override !== undefined,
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
