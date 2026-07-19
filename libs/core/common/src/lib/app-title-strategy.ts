import {
  computed,
  DestroyRef,
  effect,
  inject,
  Injectable,
  linkedSignal,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { translateSignal, TranslocoService } from '@eam-js/core/i18n';
import { filter } from 'rxjs';

const APP_TITLE = 'Enterprise Administration & Management';

@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly destroyRef = inject(DestroyRef);
  private readonly title = inject(Title);
  private readonly transloco = inject(TranslocoService);

  /**
   * Signal to hold the active title key. It is set whenever the route changes
   * and Angular's TitleStrategy updates the document title.
   */
  private readonly activeTitle = signal(APP_TITLE);
  /**
   * Signal to hold the translated title. It is derived from the active title
   * key and updates whenever the active title changes, but it doesn't for lazy
   * loaded language files.
   */
  private readonly translatedTitle = translateSignal(this.activeTitle);
  readonly pageTitle = linkedSignal(() => this.translatedTitle());
  /**
   * Signal that combines the translated title with the application title.
   */
  readonly appTitle = computed(() => this.createFullTitle(this.pageTitle()));
  /**
   * Signal to hold the raw (untranslated) title of the current route, or an
   * empty string if the route defines no title.
   */
  private readonly _routeTitle = signal('');
  readonly routeTitle = this._routeTitle.asReadonly();

  constructor() {
    super();

    effect(() => this.title.setTitle(this.appTitle()));
    this.transloco.events$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter(event => event.type === 'translationLoadSuccess')
      )
      .subscribe(() => {
        const translatedTitle = this.transloco.translate(this.activeTitle());
        this.pageTitle.set(translatedTitle);
      });
  }

  override updateTitle(routerState: RouterStateSnapshot) {
    const routeTitle = this.buildTitle(routerState);
    this._routeTitle.set(routeTitle ?? '');
    if (routeTitle) {
      this.activeTitle.set(routeTitle);
    } else {
      this.pageTitle.set(APP_TITLE);
    }
  }

  private createFullTitle(title: string): string {
    return title && title !== APP_TITLE ? `${title} - ${APP_TITLE}` : APP_TITLE;
  }
}
