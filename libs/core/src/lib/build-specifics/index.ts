import { provideStoreDevtools } from '@ngrx/store-devtools';

export const storeDevtoolsProvider = [
  provideStoreDevtools({
    name: 'Store DevTools',
    logOnly: false,
  }),
];
