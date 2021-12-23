import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { appQuery } from './app.selectors';

@Injectable({ providedIn: 'root' })
export class AppFacade {
  viewTitle$ = this.store.select(appQuery.selectViewTitle);

  constructor(private store: Store) {}
}
