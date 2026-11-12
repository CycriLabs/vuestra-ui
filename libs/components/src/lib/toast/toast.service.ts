import {
  ApplicationRef,
  ComponentRef,
  createComponent,
  DOCUMENT,
  EnvironmentInjector,
  inject,
  Service,
} from '@angular/core';
import { TranslocoService } from '@vuestra/core/i18n';
import { ToastContainer } from './toast-container';
import { ToastData, ToastRef, ToastType } from './toast-data';
import { ToastStack } from './toast-stack';
import { TOAST_CONFIG } from './toast.providers';

@Service()
export class ToastService {
  private readonly translocoService = inject(TranslocoService);
  private readonly toastStack = inject(ToastStack);
  private readonly config = inject(TOAST_CONFIG);
  private readonly environmentInjector = inject(EnvironmentInjector);
  private readonly applicationRef = inject(ApplicationRef);
  private readonly document = inject(DOCUMENT);

  private containerRef: ComponentRef<ToastContainer> | null = null;

  info(data: ToastData): ToastRef {
    return this.open('info', data);
  }

  warning(data: ToastData): ToastRef {
    return this.open('warning', data);
  }

  success(data: ToastData): ToastRef {
    return this.open('success', data);
  }

  error(data: ToastData): ToastRef {
    return this.open('error', data);
  }

  private open(
    type: ToastType,
    { message, title, params, duration, action }: ToastData
  ): ToastRef {
    this.attachContainer();

    return this.toastStack.add({
      type,
      message: this.translate(message, params),
      title: this.translate(title || '', params),
      duration: duration ?? this.config.duration,
      action: action && {
        label: this.translate(action.label, params),
        run: action.run,
      },
    });
  }

  private attachContainer(): void {
    if (this.containerRef) {
      return;
    }

    this.containerRef = createComponent(ToastContainer, {
      environmentInjector: this.environmentInjector,
    });
    this.document.body.appendChild(this.containerRef.location.nativeElement);
    this.applicationRef.attachView(this.containerRef.hostView);
  }

  private translate(key: string, params?: Record<string, unknown>): string {
    return this.translocoService.translate(key, params);
  }
}
