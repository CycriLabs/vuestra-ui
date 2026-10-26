import {
  HttpClient,
  HttpContext,
  HttpEvent,
  HttpHeaders,
  HttpParams,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { filter, map, Observable } from 'rxjs';
import { HttpConfiguration } from '../configuration';
import {
  HeaderParameter,
  ParameterCodec,
  PathParameter,
  QueryParameter,
} from './parameters';

const ParameterCodecInstance = new ParameterCodec();

/**
 * Represents the body of an HTTP request, including the value and, optionally,
 * the content type.
 */
export interface Body<T> {
  /** Body value to send as the payload */
  value: T;
  /**
   * Content type of the body, e.g. 'application/json'. Will be set as the
   * Content-Type header and defaults to 'application/json' if not specified.
   * Can be omitted for FormData, which will be handled automatically by the
   * browser.
   */
  contentType?: string;
}

/**
 * Defines the options for building a request, including path, query and header
 * parameters, as well as other HTTP options like the expected response type or
 * whether to report progress.
 */
export interface RequestOptions {
  /** Which content types to accept */
  accept?: string;
  /** The expected response type */
  responseType?: 'json' | 'text' | 'blob' | 'arraybuffer';
  /** Whether to report progress on uploads / downloads */
  reportProgress?: boolean;
  /** Allow passing HttpContext for HttpClient */
  context?: HttpContext;
  /** Path parameters for URL expansion */
  path?: Record<string, PathParameter | unknown> | unknown;
  /** Query parameters for URL expansion */
  query?: Record<string, QueryParameter | unknown> | unknown;
  /** Header parameters for API request */
  header?: Record<string, HeaderParameter | unknown> | unknown;
  /** Whether to enable URL encoding for parameters; this is useful but disabled by default for backward compatibility */
  enableParamEncoding?: boolean;
}

type RequestOptionParameters = {
  path: Record<string, PathParameter>;
  query: Record<string, QueryParameter>;
  header: Record<string, HeaderParameter>;
};

/**
 * Request builder that can be extended by API services to build HTTP
 * requests based on OpenAPI operation definitions. The builder supports path,
 * query and header parameters with different serialization styles and explode
 * options.
 */
@Service()
export class RequestBuilder {
  protected readonly http = inject(HttpClient);
  protected readonly httpConfiguration = inject(HttpConfiguration);

  public get<T>(
    operationPath: string,
    options: RequestOptions = {}
  ): Observable<T> {
    return this.request<T>('GET', operationPath, undefined, options);
  }

  public post<TResponse, TBody = TResponse>(
    operationPath: string,
    body: Body<TBody>,
    options: RequestOptions = {}
  ): Observable<TResponse> {
    return this.request<TResponse, TBody>('POST', operationPath, body, options);
  }

  public put<TResponse, TBody = TResponse>(
    operationPath: string,
    body: Body<TBody>,
    options: RequestOptions = {}
  ): Observable<TResponse> {
    return this.request<TResponse, TBody>('PUT', operationPath, body, options);
  }

  public patch<TResponse, TBody = TResponse>(
    operationPath: string,
    body: Body<TBody>,
    options: RequestOptions = {}
  ): Observable<TResponse> {
    return this.request<TResponse, TBody>(
      'PATCH',
      operationPath,
      body,
      options
    );
  }

  public delete<TResponse>(
    operationPath: string,
    options: RequestOptions = {}
  ): Observable<TResponse> {
    return this.request<TResponse>('DELETE', operationPath, undefined, options);
  }

  public request<TResponse, TBody = TResponse>(
    method: string,
    operationPath: string,
    body?: Body<TBody>,
    options: RequestOptions = {}
  ): Observable<TResponse> {
    return this.http
      .request<TResponse>(
        this.build<TBody>(method, operationPath, body, options)
      )
      .pipe(
        filter((r): r is HttpResponse<TResponse> => r instanceof HttpResponse),
        map((r: HttpResponse<TResponse>) => r.body as TResponse)
      );
  }

  /**
   * Like {@link request}, but emits all events of the request, e.g. the
   * upload progress with `reportProgress: true`.
   */
  public events<TResponse, TBody = TResponse>(
    method: string,
    operationPath: string,
    body?: Body<TBody>,
    options: RequestOptions = {}
  ): Observable<HttpEvent<TResponse>> {
    return this.http.request<TResponse>(
      this.build<TBody>(method, operationPath, body, options)
    );
  }

  private build<T>(
    method: string,
    operationPath: string,
    body?: Body<T>,
    options: RequestOptions = {}
  ): HttpRequest<T> {
    // Normalize option parameters into Parameter instances
    const normalizedParameters = this.normalizeParameters(options);

    // Add configured module configurations as path parameters
    for (const { moduleName } of this.httpConfiguration.moduleConfigs) {
      normalizedParameters.path[moduleName] = new PathParameter(
        moduleName,
        this.httpConfiguration.getUrl(moduleName),
        { skipEncode: true }
      );
    }

    // Path parameters
    let path = operationPath;
    for (const pathParam of Object.values(normalizedParameters.path)) {
      path = pathParam.append(path);
    }
    const url = path;

    // Query parameters
    let httpParams = new HttpParams(
      options.enableParamEncoding
        ? { encoder: ParameterCodecInstance }
        : undefined
    );
    const sortedQueryParams = Object.keys(normalizedParameters.query).sort(
      (a, b) => a.localeCompare(b)
    );
    for (const key of sortedQueryParams) {
      const queryParam = normalizedParameters.query[key];
      httpParams = queryParam.append(httpParams);
    }

    // Header parameters
    let httpHeaders = new HttpHeaders();
    if (options.accept) {
      httpHeaders = httpHeaders.append('Accept', options.accept);
    }
    for (const headerParam of Object.values(normalizedParameters.header)) {
      httpHeaders = headerParam.append(httpHeaders);
    }

    // Request content headers
    const bodyValue = body?.value ?? null;
    const bodyContentType = body?.contentType || 'application/json';
    if (bodyContentType && !(bodyValue instanceof FormData)) {
      httpHeaders = httpHeaders.set('Content-Type', bodyContentType);
    }

    // Perform the request
    return new HttpRequest<T>(method.toUpperCase(), url, bodyValue, {
      params: httpParams,
      headers: httpHeaders,
      responseType: options.responseType,
      reportProgress: options.reportProgress,
      context: options.context,
    });
  }

  /**
   * Converts the provided options into normalized Parameter instances, so
   * that they can be correctly serialized when building the request. This
   * allows API services to provide parameters in a simple form
   * (e.g. `query: { limit: 100 }`) without having to manually create
   * Parameter instances, while still supporting advanced serialization
   * options when needed.
   *
   * @param options The request options containing path, query, and header parameters
   * @returns The normalized parameters ready for request building
   */
  private normalizeParameters(
    options: RequestOptions
  ): RequestOptionParameters {
    const normalized: RequestOptionParameters = {
      path: {},
      query: {},
      header: {},
    };

    for (const [key, value] of Object.entries(options.path || {})) {
      normalized.path[key] =
        value instanceof PathParameter
          ? value
          : new PathParameter(key, value, {});
    }

    for (const [key, value] of Object.entries(options.query || {})) {
      normalized.query[key] =
        value instanceof QueryParameter
          ? value
          : new QueryParameter(key, value, {});
    }

    for (const [key, value] of Object.entries(options.header || {})) {
      normalized.header[key] =
        value instanceof HeaderParameter
          ? value
          : new HeaderParameter(key, value, {});
    }

    return normalized;
  }
}
