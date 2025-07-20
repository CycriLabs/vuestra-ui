import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppNews } from './app-news/app-news';
import { AppTopBar } from './app-top-bar/app-top-bar';

@Component({
  imports: [RouterOutlet, AppNews, AppTopBar],
  selector: 'landing-shell',
  template: `<app-news />
    <app-top-bar />

    <router-outlet />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingShell {}
