import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpConfiguration } from './configuration';
import { CollectionRequestDto } from './interfaces';
import { RequestQueryBuilder } from './request-query-builder';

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
  body?: unknown;
}

declare type JsonRequestOptions = RequestOptions & { responseType?: 'json' };
declare type BinaryRequestOptions = RequestOptions & { responseType?: 'blob' };

@Injectable()
export class HttpClientService {
  #http = inject(HttpClient);
  #configuration = inject(HttpConfiguration);

  protected createUri(endpoint: string): string {
    return `${this.#configuration.apiUrl}/${endpoint}`;
  }

  private filterCollectionRequest(
    props: CollectionRequestDto
  ): CollectionRequestDto {
    const filteredProps = { ...props };
    (Object.keys(filteredProps) as Array<keyof CollectionRequestDto>).forEach(
      key => filteredProps[key] === undefined && delete filteredProps[key]
    );
    return filteredProps;
  }

  private createCollectionParams(props?: CollectionRequestDto): HttpParams {
    const filtered = props ? this.filterCollectionRequest(props) : undefined;
    return new HttpParams({
      fromString: RequestQueryBuilder.create(
        filtered
          ? {
              $top: 100,
              $skip: 0,
              ...filtered,
            }
          : {
              $top: 100,
              $skip: 0,
            }
      ).buildQuery(),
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
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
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

  get<T>(endpoint: string, options?: BinaryRequestOptions): Observable<T>;
  get<T>(endpoint: string, options?: JsonRequestOptions): Observable<T>;
  get<T>(endpoint: string, options?: RequestOptions): Observable<T> {
    return this.#http.get<T>(
      this.createUri(endpoint),
      this.createOptions(options)
    );
  }

  post<T>(
    endpoint: string,
    body: unknown | null,
    options?: JsonRequestOptions
  ): Observable<T> {
    return this.#http.post<T>(
      this.createUri(endpoint),
      body,
      this.createOptions(options)
    );
  }

  patch<T>(
    endpoint: string,
    body?: unknown | null,
    options?: JsonRequestOptions
  ): Observable<T> {
    return this.#http.patch<T>(
      this.createUri(endpoint),
      body,
      this.createOptions(options)
    );
  }

  delete<T>(endpoint: string, options?: JsonRequestOptions): Observable<T> {
    return this.#http.delete<T>(
      this.createUri(endpoint),
      this.createOptions(options)
    );
  }
}
