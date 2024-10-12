import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  OnInit,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface Breadcrumb {
  label: string;
  url: string;
}

@Component({
  standalone: true,
  imports: [RouterLink, NgClass],
  selector: 'eamx-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent implements OnInit {
  rootLabel = input('Home');

  breadcrumbs: Breadcrumb[] = [];

  constructor(private readonly activatedRoute: ActivatedRoute) {}

  ngOnInit() {
    this.breadcrumbs = this.setupBreadcrumbs(this.activatedRoute.root);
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
    url: string = '',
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
