import { computed, inject, Service, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Service()
export class LocationService {
  private readonly router = inject(Router);

  // starts with the current URL, the service may be created after a navigation
  private readonly url = signal(this.router.url);
  readonly currentUrl = computed(() => this.stripSlashes(this.url()));
  readonly currentPath = computed(
    () => (this.currentUrl().match(/[^?#]*/) || [''])[0] // strip query and hash
  );

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(event => {
        this.url.set(event.urlAfterRedirects || event.url || '');
      });
  }

  private stripSlashes(url: string) {
    return url.replace(/^\/+/, '').replace(/\/+(\?|#|$)/, '$1');
  }
}
