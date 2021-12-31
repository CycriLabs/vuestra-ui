import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CollectionRequestDto } from '..';
import { HttpConfiguration } from './configuration';

interface RequestOptions {
  headers?:
    | HttpHeaders
    | {
        [header: string]: string | string[];
      };
  observe?: 'body';
  params?: HttpParams;
  collectionParams?: CollectionRequestDto;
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

  private filterCollectionRequest(
    props: CollectionRequestDto
  ): CollectionRequestDto {
    return Object.keys(props).reduce((acc, keyName) => {
      const key = keyName as keyof CollectionRequestDto;
      if (props[key] !== undefined) {
        acc[key] = props[key];
      }
      return acc;
    }, {} as CollectionRequestDto);
  }

  private createCollectionParams(props?: CollectionRequestDto): HttpParams {
    const filtered = props ? this.filterCollectionRequest(props) : undefined;
    return new HttpParams({
      fromObject: filtered
        ? {
            limit: 100,
            offset: 0,
            ...filtered,
          }
        : {
            limit: 100,
            offset: 0,
          },
    });
  }

  private mergeParams(
    collectionParams: HttpParams,
    params: HttpParams
  ): HttpParams {
    return params
      .keys()
      .filter(key => params.get(key))
      .reduce(
        (acc, key) => acc.append(key, params.get(key)!),
        collectionParams
      );
  }

  private createOptions(options?: RequestOptions): RequestOptions | undefined {
    if (!options) {
      return undefined;
    }
    if (options.collectionParams) {
      return {
        ...options,
        params: this.mergeParams(
          this.createCollectionParams(options.collectionParams),
          options.params || new HttpParams()
        ),
      };
    }
    return options;
  }

  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.http.get<T>(
      this.createUri(endpoint),
      this.createOptions(options)
    );
  }

  post<T>(
    endpoint: string,
    body: any | null,
    options?: JsonRequestOptions
  ): Observable<T> {
    return this.http.post<T>(
      this.createUri(endpoint),
      body,
      this.createOptions(options)
    );
  }

  delete<T>(endpoint: string, options?: JsonRequestOptions): Observable<T> {
    return this.http.delete<T>(
      this.createUri(endpoint),
      this.createOptions(options)
    );
  }
}
