import { InjectionToken } from '@angular/core';

export interface HttpConfig {
  baseUrl: string;
}

export const HTTP_CONFIG = new InjectionToken<HttpConfig>('http-config');
