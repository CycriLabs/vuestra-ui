import { inject, Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { map, ReplaySubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LocationService {
  readonly router = inject(Router);
  private urlSubject = new ReplaySubject<string>(1);

  currentUrl = this.urlSubject.pipe(map(url => this.stripSlashes(url)));
  currentPath = this.currentUrl.pipe(
    map(url => (url.match(/[^?#]*/) || [''])[0]) // strip query and hash
  );

  constructor() {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        return this.urlSubject.next(event.urlAfterRedirects || event.url || '');
      }
    });
  }

  private stripSlashes(url: string) {
    return url.replace(/^\/+/, '').replace(/\/+(\?|#|$)/, '$1');
  }
}
