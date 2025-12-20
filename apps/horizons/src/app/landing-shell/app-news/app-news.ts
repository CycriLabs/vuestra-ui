import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import News from '../../../../public/data/news.json';
import { NEWS_ACTIVE } from '../news-provider';

@Component({
  selector: 'app-news',
  imports: [Icon],
  template: `
    @if (newsActive()) {
      <div class="fixed top-0 left-0 h-8 w-full">
        <div class="flex items-center justify-between">
          {{ announcement.content }}

          <a aria-hidden="true" (click)="hideNews()">
            <eamx-icon>close</eamx-icon>
          </a>
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppNews {
  protected readonly newsActive = inject(NEWS_ACTIVE);

  protected readonly announcement = News;

  hideNews() {
    this.newsActive.set(false);
  }
}
