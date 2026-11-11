import {
  DestroyRef,
  effect,
  inject,
  Service,
  signal,
  untracked,
} from '@angular/core';
import { ActivatedRoute, Route } from '@angular/router';

/**
 * Labels that replace the route title of a route in the breadcrumb, e.g. the
 * name of the shown record instead of "View Project". Labels are shown as
 * given, not translated.
 */
@Service()
export class BreadcrumbLabels {
  private readonly labels = signal<ReadonlyMap<Route, string>>(new Map());

  /** Label of the route, if one is set. */
  labelOf(route: Route | null | undefined): string | undefined {
    return route ? this.labels().get(route) : undefined;
  }

  set(route: Route, label: string) {
    untracked(() =>
      this.labels.update(labels => new Map(labels).set(route, label))
    );
  }

  clear(route: Route) {
    untracked(() =>
      this.labels.update(labels => {
        const next = new Map(labels);
        next.delete(route);
        return next;
      })
    );
  }
}

/**
 * Shows `label()` instead of the title of the current route in the
 * breadcrumb while the calling component lives; the title is shown while the
 * label is empty, e.g. during loading.
 *
 * With `parent`, the label replaces the title of the parent route, e.g. of a
 * route that only groups the views of a record.
 *
 * @example
 * injectBreadcrumbLabel(() => this.projectQuery.data()?.title);
 * injectBreadcrumbLabel(() => this.issue()?.project.title, { parent: true });
 */
export function injectBreadcrumbLabel(
  label: () => string | null | undefined,
  options: { parent?: boolean } = {}
) {
  const activatedRoute = inject(ActivatedRoute);
  const route = options.parent
    ? activatedRoute.parent?.routeConfig
    : activatedRoute.routeConfig;
  const labels = inject(BreadcrumbLabels);
  if (!route) {
    return;
  }

  effect(() => {
    const value = label();
    if (value) {
      labels.set(route, value);
    } else {
      labels.clear(route);
    }
  });
  inject(DestroyRef).onDestroy(() => labels.clear(route));
}
