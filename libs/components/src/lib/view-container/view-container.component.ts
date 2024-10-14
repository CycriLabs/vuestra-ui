import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { ViewState } from './view-state';

class AppViewContext<T> {
  $implicit: ViewState<T> | null = null;
  view: ViewState<T> | null = null;
}

@Component({
  standalone: true,
  selector: 'eamx-view-container',
  templateUrl: './view-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewContainerComponent<T> {
  @Input() viewTmp: TemplateRef<AppViewContext<T>> | null = null;
  @Input() emptyTmp: TemplateRef<AppViewContext<T>> | null = null;
  @Input() loadingTmp: TemplateRef<AppViewContext<T>> | null = null;
  @Input() errorTmp: TemplateRef<AppViewContext<T>> | null = null;

  @Input() set view(view: ViewState<T> | null) {
    if (view) {
      setTimeout(() => this.updateView(view));
    }
  }

  constructor(
    private readonly viewContainerRef: ViewContainerRef,
    private readonly cd: ChangeDetectorRef
  ) {}

  private updateView(view: ViewState<T>) {
    const context = { view, $implicit: view };
    this.viewContainerRef.clear();

    if (view.loading && this.loadingTmp) {
      this.viewContainerRef.createEmbeddedView(this.loadingTmp, context);
    } else if (view.error && !view.loading && this.errorTmp) {
      this.viewContainerRef.createEmbeddedView(this.errorTmp, context);
    } else if (this.hasData(view) && !view.error && this.viewTmp) {
      this.viewContainerRef.createEmbeddedView(this.viewTmp, context);
    } else if (view.loaded && !view.error && this.emptyTmp) {
      this.viewContainerRef.createEmbeddedView(this.emptyTmp, context);
    }
    this.cd.markForCheck();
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
