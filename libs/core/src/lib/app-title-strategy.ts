import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

const DEFAULT_APP_TITLE = 'Enterprise Administration & Management';

@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  readonly #title = inject(Title);

  override updateTitle(routerState: RouterStateSnapshot) {
    const routeTitle = this.buildTitle(routerState);
    const title =
      routeTitle !== undefined
        ? `${routeTitle} - ${DEFAULT_APP_TITLE}`
        : DEFAULT_APP_TITLE;
    this.#title.setTitle(title);
  }
}
