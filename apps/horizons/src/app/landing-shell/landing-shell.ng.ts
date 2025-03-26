import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppNews } from './app-news/app-news.ng';

@Component({
  imports: [AppNews],
  selector: 'landing-shell',
  template: `<div class="">
    <app-news />
  </div>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingShell {}
