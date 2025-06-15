import {
  ChangeDetectionStrategy,
  Component,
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

@Component({
  selector: 'eamx-view-container',
  template: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewContainerComponent<T> {
  view = input.required<ViewState<T> | null>();
  viewTmp = input<TemplateRef<AppViewContext<T>> | null>(null);
  emptyTmp = input<TemplateRef<AppViewContext<T>> | null>(null);
  loadingTmp = input<TemplateRef<AppViewContext<T>> | null>(null);
  errorTmp = input<TemplateRef<AppViewContext<T>> | null>(null);

  viewContainerRef = inject(ViewContainerRef);

  updateView = effect(() => {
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

  private hasData({ data, loaded, error }: ViewState<T>) {
    return (
      !error &&
      loaded &&
      ((data && !Array.isArray(data)) ||
        (Array.isArray(data) && data.length > 0))
    );
  }
}
