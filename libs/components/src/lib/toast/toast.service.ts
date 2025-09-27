import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@eam-js/core/i18n';
import { ActiveToast, ToastrService } from 'ngx-toastr';
import { ToastData } from './toast-data';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly translocoService = inject(TranslocoService);
  private readonly toastr = inject(ToastrService);

  info({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.info(
      this.translate(message),
      this.translate(title || '')
    );
  }

  warning({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.warning(
      this.translate(message),
      this.translate(title || '')
    );
  }

  success({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.success(
      this.translate(message),
      this.translate(title || '')
    );
  }

  error({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.error(
      this.translate(message),
      this.translate(title || '')
    );
  }

  private translate(key: string): string {
    return this.translocoService.translate(key);
  }
}
