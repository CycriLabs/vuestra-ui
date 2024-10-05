/* eslint-disable @typescript-eslint/ban-types */
import { Signal, computed } from '@angular/core';
import {
  SignalStoreFeature,
  signalStoreFeature,
  withComputed,
  withState,
} from '@ngrx/signals';

export type RequestState =
  | 'init'
  | 'loading'
  | 'loaded'
  | { error: string | null };

export type NamedRequestStateSlice<Collection extends string> = {
  [K in Collection as `${K}RequestState`]: RequestState;
};

export interface RequestStateSlice {
  requestState: RequestState;
}

export type NamedRequestStateSignals<Prop extends string> = {
  [K in Prop as `${K}Loading`]: Signal<boolean>;
} & {
  [K in Prop as `${K}Loaded`]: Signal<boolean>;
} & {
  [K in Prop as `${K}Error`]: Signal<string | null>;
};

export interface RequestStateSignals {
  loading: Signal<boolean>;
  loaded: Signal<boolean>;
  error: Signal<string | null>;
}

export function getRequestStateKeys(config?: { collection?: string }) {
  const prop = config?.collection;
  return {
    requestStateKey: prop ? `${config.collection}RequestState` : 'requestState',
    loadingKey: prop ? `${config.collection}Loading` : 'loading',
    loadedKey: prop ? `${config.collection}Loaded` : 'loaded',
    errorKey: prop ? `${config.collection}Error` : 'error',
  };
}

// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export function withRequestState<Collection extends string>(config: {
  collection: Collection;
}): SignalStoreFeature<
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  { state: {}; signals: {}; methods: {} },
  {
    state: NamedRequestStateSlice<Collection>;
    signals: NamedRequestStateSignals<Collection>;
    methods: {};
  }
>;
export function withRequestState(): SignalStoreFeature<
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  { state: {}; signals: {}; methods: {} },
  {
    state: RequestStateSlice;
    signals: RequestStateSignals;
    methods: {};
  }
>;
export function withRequestState<Collection extends string>(config?: {
  collection: Collection;
}): SignalStoreFeature {
  const { requestStateKey, errorKey, loadedKey, loadingKey } =
    getRequestStateKeys(config);

  return signalStoreFeature(
    withState({ [requestStateKey]: 'init' }),
    withComputed((state: Record<string, Signal<unknown>>) => {
      const requestState = state[requestStateKey] as Signal<RequestState>;

      return {
        [loadingKey]: computed(() => requestState() === 'loading'),
        [loadedKey]: computed(() => requestState() === 'loaded'),
        [errorKey]: computed(() => {
          const v = requestState();
          return typeof v === 'object' ? v.error : null;
        }),
      };
    })
  );
}

export function setLoading<Prop extends string>(
  prop?: Prop
): NamedRequestStateSlice<Prop> | RequestStateSlice {
  if (prop) {
    return {
      [`${prop}RequestState`]: 'loading',
    } as NamedRequestStateSlice<Prop>;
  }

  return { requestState: 'loading' };
}

export function setLoaded<Prop extends string>(
  prop?: Prop
): NamedRequestStateSlice<Prop> | RequestStateSlice {
  if (prop) {
    return {
      [`${prop}RequestState`]: 'loaded',
    } as NamedRequestStateSlice<Prop>;
  } else {
    return { requestState: 'loaded' };
  }
}

export function setError<Prop extends string>(
  error: string | null,
  prop?: Prop
): NamedRequestStateSlice<Prop> | RequestStateSlice {
  if (prop) {
    return {
      [`${prop}RequestState`]: { error },
    } as NamedRequestStateSlice<Prop>;
  } else {
    return { requestState: { error } };
  }
}
