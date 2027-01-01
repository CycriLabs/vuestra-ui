import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { injectEnvironmentConfig } from '@vuestra/core/environment-config';
import { i18nLoaderFactory, TranslocoService } from '@vuestra/core/i18n';
import { WidgetDefinition } from '@vuestra/dashboard/widgets';
import { catchError, of, switchMap } from 'rxjs';

/**
 * Title of a widget in the active language, from the translations of the
 * domain of the widget. Shows the type if they cannot be loaded.
 */
@Component({
  selector: 'widget-title',
  template: `{{ title() }}`,
})
export class WidgetTitle {
  readonly definition = input.required<WidgetDefinition>();

  private readonly transloco = inject(TranslocoService);
  private readonly config = injectEnvironmentConfig();

  protected readonly title = toSignal(
    toObservable(this.definition).pipe(
      switchMap(({ title, type, i18n }) =>
        this.transloco
          .selectTranslate<string>(
            title,
            {},
            {
              scope: i18n.scope,
              loader: i18nLoaderFactory(this.config().languages, i18n.load),
            }
          )
          .pipe(catchError(() => of(type)))
      )
    ),
    { initialValue: '' }
  );
}
