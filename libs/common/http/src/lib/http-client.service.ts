import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpConfiguration } from './configuration';

interface RequestOptions {
  headers?:
    | HttpHeaders
    | {
        [header: string]: string | string[];
      };
  observe?: 'body';
  params?: HttpParams;
  reportProgress?: boolean;
  withCredentials?: boolean;
  body?: any;
}

declare type JsonRequestOptions = RequestOptions & { responseType?: 'json' };

@Injectable()
export class HttpClientService {
  public constructor(
    private readonly http: HttpClient,
    private readonly configuration: HttpConfiguration
  ) {}

  protected createUri(endpoint: string): string {
    return `${this.configuration.apiUri}/${endpoint}`;
  }

  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.http.get<T>(this.createUri(endpoint), options);
  }

  post<T>(
    endpoint: string,
    body: any | null,
    options?: JsonRequestOptions
  ): Observable<T> {
    return this.http.post<T>(this.createUri(endpoint), body, options);
  }

  delete<T>(endpoint: string, options?: JsonRequestOptions): Observable<T> {
    return this.http.delete<T>(this.createUri(endpoint), options);
  }
}
