import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import News from '../../../../public/data/news.json';
import { NEWS_ACTIVE } from '../news-provider';

interface Announcement {
  id: number;
  content: string;
}

const STORAGE_KEY = 'horizons';

@Component({
  selector: 'app-news',
  imports: [Icon],
  template: `
    @let _announcement = announcement();
    @if (newsActive() && _announcement) {
      <div class="bg-background fixed top-0 left-0 z-10 h-8 w-full">
        <div class="flex h-full items-center justify-between px-4">
          <span class="grow text-center">{{ _announcement.content }}</span>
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

  protected readonly announcement = signal<Announcement | null>(null);

  constructor() {
    afterNextRender(() => {
      const itemString = localStorage.getItem(STORAGE_KEY);

      if (itemString) {
        const item = JSON.parse(itemString);

        if (!item.hiddenNews || item.hiddenNews !== News.id) {
          this.newsActive.set(true);
          this.announcement.set(News);
        } else {
          this.newsActive.set(false);
        }
      } else {
        this.newsActive.set(true);
        this.announcement.set(News);
      }
    });
  }

  hideNews() {
    this.newsActive.set(false);

    const announcement = this.announcement();
    if (announcement) {
      const item = {
        hiddenNews: announcement.id,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(item));
    }
  }
}
