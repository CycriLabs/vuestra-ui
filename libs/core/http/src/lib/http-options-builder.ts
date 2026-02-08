import { HttpHeaders, HttpParams } from '@angular/common/http';
import { CollectionRequestDto } from './interfaces';
import { RequestQueryBuilder } from './request-query-builder';

export interface RequestOptions {
  headers?:
    | HttpHeaders
    | {
        [header: string]: string | string[];
      };
  observe?: 'body';
  params?: HttpParams;
  reportProgress?: boolean;
  withCredentials?: boolean;
  body?: unknown;
}
export declare type JsonRequestOptions = RequestOptions & {
  responseType?: 'json';
};
export declare type BinaryRequestOptions = RequestOptions & {
  responseType?: 'blob';
};

function filterCollectionRequest(
  props: CollectionRequestDto
): CollectionRequestDto {
  const filteredProps = { ...props };
  (Object.keys(filteredProps) as Array<keyof CollectionRequestDto>).forEach(
    key => filteredProps[key] === undefined && delete filteredProps[key]
  );
  return filteredProps;
}

function createCollectionParams(props?: CollectionRequestDto): HttpParams {
  const filtered = props ? filterCollectionRequest(props) : undefined;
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

function mergeParams(
  collectionParams: HttpParams,
  params: HttpParams
): HttpParams {
  return params
    .keys()
    .filter(key => params.get(key))
    .reduce(
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      (acc, key) => acc.appendAll({ [key]: params.getAll(key)! }),
      collectionParams
    );
}

export function createOptions(
  options?: BinaryRequestOptions & {
    collectionParams?: CollectionRequestDto;
  }
): RequestOptions | undefined;
export function createOptions(
  options?: JsonRequestOptions & {
    collectionParams?: CollectionRequestDto;
  }
): RequestOptions | undefined;
export function createOptions(
  options?: RequestOptions & {
    collectionParams?: CollectionRequestDto;
  }
): RequestOptions | undefined {
  if (!options) {
    return undefined;
  }
  if (options.collectionParams) {
    return {
      ...options,
      params: mergeParams(
        createCollectionParams(options.collectionParams),
        options.params || new HttpParams()
      ),
    };
  }
  return options;
}

export function toHttpParams(params: Record<string, any>): HttpParams {
  let httpParams = new HttpParams();
  Object.keys(params).forEach(key => {
    const value = params[key];
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        value.forEach(v => {
          httpParams = httpParams.append(key, v.toString());
        });
      } else {
        httpParams = httpParams.set(key, value.toString());
      }
    }
  });
  return httpParams;
}
