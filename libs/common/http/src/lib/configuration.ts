import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';

export const BASE_URI = new InjectionToken<string>('Base URI');
export const API_CONTEXT = new InjectionToken<string>('API Context');

@Injectable()
export class HttpConfiguration {
  baseUri = '';
  apiContext = '';

  constructor(
    @Optional() @Inject(BASE_URI) baseUri?: string,
    @Optional() @Inject(API_CONTEXT) apiContext?: string
  ) {
    this.baseUri = baseUri ?? '';
    this.apiContext = apiContext ?? this.apiContext;
  }

  get apiUri() {
    return this.baseUri + this.apiContext;
  }
}
