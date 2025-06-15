import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  BinaryRequestOptions,
  createOptions,
  JsonRequestOptions,
  RequestOptions,
} from './http-options-builder';

/**
 * @deprecated Use HttpClient from @angular/common/http directly. For options, use createOptions from @eam-js/core/http.
 */
@Injectable()
export class HttpClientService {
  #http = inject(HttpClient);

  get<T>(endpoint: string, options?: BinaryRequestOptions): Observable<T>;
  get<T>(endpoint: string, options?: JsonRequestOptions): Observable<T>;
  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.#http.get<T>(endpoint, createOptions(options));
  }

  post<T>(
    endpoint: string,
    body: unknown | null,
    options?: JsonRequestOptions
  ): Observable<T> {
    return this.#http.post<T>(endpoint, body, createOptions(options));
  }

  patch<T>(
    endpoint: string,
    body?: unknown | null,
    options?: JsonRequestOptions
  ): Observable<T> {
    return this.#http.patch<T>(endpoint, body, createOptions(options));
  }

  delete<T>(endpoint: string, options?: JsonRequestOptions): Observable<T> {
    return this.#http.delete<T>(endpoint, createOptions(options));
  }
}
