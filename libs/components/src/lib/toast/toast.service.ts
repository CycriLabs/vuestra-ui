import { Injectable } from '@angular/core';
import { ActiveToast, ToastrService } from 'ngx-toastr';
import { ToastData } from './toast-data';
import { ToastModule } from './toast.module';

@Injectable({ providedIn: ToastModule })
export class ToastService {
  constructor(private readonly toastr: ToastrService) {}

  info({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.info(message, title);
  }

  warning({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.warning(message, title);
  }

  success({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.success(message, title);
  }

  error({ message, title }: ToastData): ActiveToast<any> {
    return this.toastr.error(message, title);
  }
}
