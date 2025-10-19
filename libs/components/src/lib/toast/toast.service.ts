import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@eam-js/core/i18n';
import { ActiveToast, ToastrService } from 'ngx-toastr';
import { ToastData } from './toast-data';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly translocoService = inject(TranslocoService);
  private readonly toastr = inject(ToastrService);

  info({ message, title, params }: ToastData): ActiveToast<any> {
    return this.toastr.info(
      this.translate(message, params),
      this.translate(title || '', params)
    );
  }

  warning({ message, title, params }: ToastData): ActiveToast<any> {
    return this.toastr.warning(
      this.translate(message, params),
      this.translate(title || '', params)
    );
  }

  success({ message, title, params }: ToastData): ActiveToast<any> {
    return this.toastr.success(
      this.translate(message, params),
      this.translate(title || '', params)
    );
  }

  error({ message, title, params }: ToastData): ActiveToast<any> {
    return this.toastr.error(
      this.translate(message, params),
      this.translate(title || '', params)
    );
  }

  private translate(key: string, params?: Record<string, unknown>): string {
    return this.translocoService.translate(key, params);
  }
}
