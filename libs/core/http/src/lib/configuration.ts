import { inject, Injectable, InjectionToken } from '@angular/core';

export const API_URL = new InjectionToken<string>(
  '[@eam-js/core/http] API URL'
);
export const BATCHES_URL = new InjectionToken<string>(
  '[@eam-js/core/http] Batches URL'
);

@Injectable()
export class HttpConfiguration {
  #apiUrl = '';
  #batchesUrl = '';

  readonly #API_URL = inject(API_URL, {
    optional: true,
  });
  readonly #BATCHES_URL = inject(BATCHES_URL, {
    optional: true,
  });

  constructor() {
    this.#apiUrl = this.#API_URL ?? '';
    this.#batchesUrl = this.#BATCHES_URL ?? '';
  }

  get apiUrl() {
    return this.#apiUrl;
  }

  get batchesUrl() {
    return this.#batchesUrl;
  }
}
