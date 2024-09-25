import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';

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

  constructor(
    @Optional() @Inject(API_URL) apiUrl?: string,
    @Optional() @Inject(BATCHES_URL) batchesUrl?: string
  ) {
    this.#apiUrl = apiUrl ?? '';
    this.#batchesUrl = batchesUrl ?? '';
  }

  get apiUrl() {
    return this.#apiUrl;
  }

  get batchesUrl() {
    return this.#batchesUrl;
  }
}
