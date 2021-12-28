import { StoreDevtoolsModule } from '@ngrx/store-devtools';

export const storeDevtoolsModule = [
  StoreDevtoolsModule.instrument({
    name: 'StableNet Store DevTools',
    logOnly: false,
  }),
];
