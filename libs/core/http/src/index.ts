export {
  injectMutation,
  injectQuery,
  QueryClient,
} from '@tanstack/angular-query-experimental';
export { ApiUrlBuilder } from './lib/api-url-builder';
export { API_URL, BATCHES_URL, HttpConfiguration } from './lib/configuration';
export { HttpClientService } from './lib/http-client.service';
export { HttpError } from './lib/http-error';
export { createOptions } from './lib/http-options-builder';
export { provideHttp } from './lib/http.providers';
export type {
  CollectionDto,
  CollectionRequestDto,
  EntityRequestDto,
} from './lib/interfaces';
