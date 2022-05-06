import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectViewTitle } from './state/app/app.reducer';

@Injectable({ providedIn: 'root' })
export class CoreFacade {
  viewTitle$ = this.store.select(selectViewTitle);

  constructor(private store: Store) {}
}
