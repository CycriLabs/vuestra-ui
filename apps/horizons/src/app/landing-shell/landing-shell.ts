import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppNews } from './app-news/app-news';
import { AppTopBar } from './app-top-bar/app-top-bar';
import { NEWS_ACTIVE } from './news-provider';

@Component({
  selector: 'landing-shell',
  imports: [RouterOutlet, AppNews, AppTopBar],
  template: `
    <app-news />
    <app-top-bar />

    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
  },
})
export class LandingShell {
  private readonly newsActive = inject(NEWS_ACTIVE);

  protected readonly computedClass = computed(() => ({
    'layout-news-active': this.newsActive(),
  }));
}
