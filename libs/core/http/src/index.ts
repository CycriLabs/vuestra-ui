export {
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@tanstack/angular-query-experimental';
export { ApiUrlBuilder } from './lib/api-url-builder';
export { API_URL, BATCHES_URL, HttpConfiguration } from './lib/configuration';
export { HttpError } from './lib/http-error';
export { createOptions } from './lib/http-options-builder';
export { provideHttp, QUERY_CLIENT } from './lib/http.providers';
export type {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
} from './lib/interfaces';
