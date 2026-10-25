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
export { ApiError, type ApiErrorDetail } from './lib/http-error';
export {
  HTTP_ERROR_MAPPERS,
  type HttpErrorMapper,
  provideHttpErrorMappers,
} from './lib/http-error-mapper';
export { REDIRECT_ON_404 } from './lib/http-not-found.interceptor';
export { provideHttp, QUERY_CLIENT } from './lib/http.providers';
export {
  MUTATION_NOTIFIER,
  type MutationNotification,
  type MutationNotifications,
  type MutationNotifier,
  provideMutationNotifier,
  type ResolvedMutationNotification,
} from './lib/mutation-notifications';
export {
  HeaderParameter,
  PathParameter,
  QueryParameter,
  RequestBuilder,
} from './lib/request-builder';
