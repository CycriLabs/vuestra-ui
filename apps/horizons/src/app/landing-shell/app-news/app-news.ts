import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import News from '../../../../public/data/news.json';
import { NEWS_ACTIVE } from '../news-provider';

@Component({
  selector: 'app-news',
  imports: [Icon],
  template: `
    @if (newsActive()) {
      <div class="bg-background fixed top-0 left-0 z-10 h-8 w-full">
        <div class="flex h-full items-center justify-between px-4">
          <span class="grow text-center">{{ announcement.content }}</span>

          <a
            aria-hidden="true"
            class="inline-flex cursor-pointer"
            (click)="hideNews()"
          >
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
