import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import News from '../../../../public/data/news.json';
import { IconComponent } from './icon.ng';

@Component({
  imports: [IconComponent],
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
  isNewsActive = signal(true);

  announcement = News;

  hideNews() {
    this.isNewsActive.set(false);
  }
}
