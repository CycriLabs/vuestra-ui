import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppNews } from './app-news/app-news';
import { AppTopBar } from './app-top-bar/app-top-bar';

@Component({
  selector: 'landing-shell',
  imports: [RouterOutlet, AppNews, AppTopBar],
  template: `<app-news />
    <app-top-bar />

    <router-outlet />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LandingShell {}
