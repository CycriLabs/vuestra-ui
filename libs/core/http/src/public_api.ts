export {
  injectMutation,
  injectQuery,
  keepPreviousData,
  mutationOptions,
  QueryClient,
  queryOptions,
  type CreateMutationOptions,
  type CreateMutationResult,
  type CreateQueryResult,
  type MutationKey,
  type MutationStatus,
  type QueryKey,
} from '@tanstack/angular-query-experimental';
export {
  API_GATEWAY,
  API_URL,
  BATCHES_URL,
  HttpConfiguration,
  MODULE_CONFIGS,
} from './lib/configuration';
export { type HttpConfigOptions } from './lib/http-config-options';
export {
  HttpError,
  type HttpErrorResponseDetail,
  type HttpErrorResponseDetails,
} from './lib/http-error';
export { REDIRECT_ON_404 } from './lib/http-not-found.interceptor';
export { provideHttp, QUERY_CLIENT } from './lib/http.providers';
export type {
  CollectionDto,
  CollectionMetaDto,
  CollectionRequestDto,
  SortParameter,
} from './lib/interfaces';
export {
  HeaderParameter,
  PathParameter,
  QueryParameter,
  RequestBuilder,
} from './lib/request-builder';
