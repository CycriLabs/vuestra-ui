import {
  StoreDevtoolsModule,
  provideStoreDevtools,
} from '@ngrx/store-devtools';

export const storeDevtoolsModule = [
  StoreDevtoolsModule.instrument({
    name: 'Store DevTools',
    logOnly: false,
  }),
];

export const storeDevtoolsProvider = [
  provideStoreDevtools({
    name: 'Store DevTools',
    logOnly: false,
  }),
];
