import {
  EnvironmentProviders,
  inject,
  InjectionToken,
  Injector,
  makeEnvironmentProviders,
  Type,
} from '@angular/core';
import { MutationCache } from '@tanstack/angular-query-experimental';

/**
 * A notification shown after a mutation, declared in the mutation's
 * `meta.notify`. Title and message are translation keys.
 *
 * The parameter types of `params` are not checked against the mutation, so
 * annotate them with the actual result and variables types.
 */
export interface MutationNotification<TData = never, TVariables = never> {
  title: string;
  /**
   * Error notifications fall back to the message of the error.
   */
  message?: string;
  /**
   * Creates the translation params from the mutation result (or the error)
   * and the variables of the mutation.
   */
  params?: (data: TData, variables: TVariables) => Record<string, unknown>;
}

export interface MutationNotifications {
  success?: MutationNotification;
  error?: MutationNotification;
}

/**
 * A notification with its params resolved, as handed to the
 * {@link MutationNotifier}.
 */
export interface ResolvedMutationNotification {
  title: string;
  message: string;
  params?: Record<string, unknown>;
}

/**
 * Displays the notifications declared by mutations, e.g. as toasts.
 */
export interface MutationNotifier {
  success(notification: ResolvedMutationNotification): unknown;
  error(notification: ResolvedMutationNotification): unknown;
}

export const MUTATION_NOTIFIER = new InjectionToken<MutationNotifier>(
  '[@vuestra/core/http] Mutation Notifier'
);

declare module '@tanstack/angular-query-experimental' {
  interface Register {
    mutationMeta: {
      notify?: MutationNotifications;
    } & Record<string, unknown>;
  }
}

export function provideMutationNotifier(
  notifier: Type<MutationNotifier>
): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: MUTATION_NOTIFIER, useExisting: notifier },
  ]);
}

/**
 * Creates a mutation cache that forwards the notifications declared in the
 * `meta.notify` of a mutation to the {@link MUTATION_NOTIFIER}. Must be called
 * in an injection context.
 */
export function createMutationCache(): MutationCache {
  const injector = inject(Injector);
  // resolved lazily, as the notifier may depend on services that are not
  // available yet while the query client is created
  const notifier = () => injector.get(MUTATION_NOTIFIER, null);

  return new MutationCache({
    onSuccess: (data, variables, _onMutateResult, mutation) => {
      const notification = mutation.meta?.notify?.success;
      if (notification) {
        notifier()?.success(resolve(notification, data, variables));
      }
    },
    onError: (error, variables, _onMutateResult, mutation) => {
      const notification = mutation.meta?.notify?.error;
      if (notification) {
        notifier()?.error(
          resolve(notification, error, variables, error.message)
        );
      }
    },
  });
}

function resolve(
  { title, message, params }: MutationNotification,
  data: unknown,
  variables: unknown,
  fallbackMessage = ''
): ResolvedMutationNotification {
  return {
    title,
    message: message ?? fallbackMessage,
    params: params?.(data as never, variables as never),
  };
}
