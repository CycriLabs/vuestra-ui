import { inject, Injectable, InjectionToken } from '@angular/core';
import { WINDOW } from '../window.providers';

export interface Encoder {
  encode(value: string): string;
  decode(value: string): string;
}

@Injectable({ providedIn: 'root' })
class EncoderImpl implements Encoder {
  private readonly window = inject(WINDOW);

  encode(value: string): string {
    try {
      return this.window.btoa(value);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Can not encode local storage value.', err);
    }
    return '';
  }

  decode(value: string): string {
    try {
      return this.window.atob(value);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Can not decode local storage value.', err);
    }
    return '';
  }
}

export const ENCODER = new InjectionToken<Encoder>('[@eam-js/core] Encoder', {
  providedIn: 'root',
  factory: () => inject(EncoderImpl),
});
