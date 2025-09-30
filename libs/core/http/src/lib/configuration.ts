import { inject, Injectable, InjectionToken } from '@angular/core';

export const API_URL = new InjectionToken<string>(
  '[@eam-js/core/http] API URL'
);
export const BATCHES_URL = new InjectionToken<string>(
  '[@eam-js/core/http] Batches URL'
);

@Injectable()
export class HttpConfiguration {
  private _apiUrl = '';
  private _batchesUrl = '';

  private readonly API_URL = inject(API_URL, {
    optional: true,
  });
  private readonly BATCHES_URL = inject(BATCHES_URL, {
    optional: true,
  });

  constructor() {
    this._apiUrl = this.API_URL ?? '';
    this._batchesUrl = this.BATCHES_URL ?? '';
  }

  get apiUrl() {
    return this._apiUrl;
  }

  get batchesUrl() {
    return this._batchesUrl;
  }
}
