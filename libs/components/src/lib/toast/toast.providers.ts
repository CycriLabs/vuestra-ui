import { EnvironmentProviders } from '@angular/core';
import { provideToastr, ToastNoAnimation } from 'ngx-toastr';

export function provideToast(): EnvironmentProviders {
  return provideToastr({
    toastComponent: ToastNoAnimation,
  });
}
