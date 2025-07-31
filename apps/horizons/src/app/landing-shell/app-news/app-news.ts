import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import News from '../../../../public/data/news.json';

@Component({
  imports: [Icon],
  selector: 'app-news',
  template: `
    @if (isNewsActive()) {
      <div class="d-flex justify-content-between align-items-center">
        {{ announcement.content }}

        <a (click)="hideNews()" aria-hidden="true">
          <eamx-icon>close</eamx-icon>
        </a>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppNews {
  protected readonly isNewsActive = signal(true);
  protected readonly announcement = News;

  hideNews() {
    this.isNewsActive.set(false);
  }
}
