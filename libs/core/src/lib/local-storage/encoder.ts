import { inject, Inject, InjectionToken, Optional } from '@angular/core';
import { WINDOW_TOKEN } from '../window';

export interface Encoder {
  encode(value: string): string;
  decode(value: string): string;
}

class EncoderImpl implements Encoder {
  constructor(
    @Optional() @Inject(WINDOW_TOKEN) private readonly window: Window
  ) {}

  encode(value: string): string {
    try {
      return this.window.btoa(value);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Can not encode local storage value.');
    }
    return '';
  }

  decode(value: string): string {
    try {
      return this.window.atob(value);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('Can not decode local storage value.');
    }
    return '';
  }
}

export const ENCODER_TOKEN = new InjectionToken<Encoder>('ENCODER_TOKEN', {
  providedIn: 'root',
  factory: () => new EncoderImpl(inject(WINDOW_TOKEN)),
});
