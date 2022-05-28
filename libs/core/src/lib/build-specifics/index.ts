import { StoreDevtoolsModule } from '@ngrx/store-devtools';

export const storeDevtoolsModule = [
  StoreDevtoolsModule.instrument({
    name: 'Store DevTools',
    logOnly: false,
  }),
];
