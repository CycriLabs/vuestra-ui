import { EnvironmentProviders } from '@angular/core';
import { provideToastr } from 'ngx-toastr';

export function provideToast(): EnvironmentProviders {
  return provideToastr();
}
