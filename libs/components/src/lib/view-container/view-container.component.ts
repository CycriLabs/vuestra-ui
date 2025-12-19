import {
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { ViewState } from './view-state';

class AppViewContext<T> {
  $implicit: ViewState<T> | null = null;
  view: ViewState<T> | null = null;
}

@Directive({
  selector: 'eamx-view-container, [eamx-view-container], [eamxViewContainer]',
})
export class ViewContainerComponent<T> {
  readonly view = input.required<ViewState<T> | null>();
  readonly viewTmp = input<TemplateRef<AppViewContext<T>> | null>(null);
  readonly emptyTmp = input<TemplateRef<AppViewContext<T>> | null>(null);
  readonly loadingTmp = input<TemplateRef<AppViewContext<T>> | null>(null);
  readonly errorTmp = input<TemplateRef<AppViewContext<T>> | null>(null);

  private readonly viewContainerRef = inject(ViewContainerRef);

  constructor() {
    effect(() => {
      const view = this.view();
      if (!view) {
        return;
      }

      const context = { view, $implicit: view };
      this.viewContainerRef.clear();

      const loadingTmp = this.loadingTmp();
      const errorTmp = this.errorTmp();
      const viewTmp = this.viewTmp();
      const emptyTmp = this.emptyTmp();

      if (view.loading && loadingTmp) {
        this.viewContainerRef.createEmbeddedView(loadingTmp, context);
      } else if (view.error && !view.loading && errorTmp) {
        this.viewContainerRef.createEmbeddedView(errorTmp, context);
      } else if (this.hasData(view) && viewTmp) {
        this.viewContainerRef.createEmbeddedView(viewTmp, context);
      } else if (view.loaded && !view.error && emptyTmp) {
        this.viewContainerRef.createEmbeddedView(emptyTmp, context);
      }
    });
  }

  private hasData({ data, loaded, error }: ViewState<T>) {
    return (
      !error &&
      loaded &&
      ((data && !Array.isArray(data)) ||
        (Array.isArray(data) && data.length > 0))
    );
  }
}
