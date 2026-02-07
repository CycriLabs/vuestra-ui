import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Dialog, DialogContainer } from '../dialog';
import {
  ConfirmationDialog,
  ConfirmationDialogData,
} from './confirmation-dialog';

@Injectable({ providedIn: 'root' })
export class ConfirmationService {
  private readonly dialog = inject(Dialog);

  open(data: ConfirmationDialogData): Observable<boolean> {
    return this.dialog
      .open<boolean, ConfirmationDialogData, ConfirmationDialog>(
        ConfirmationDialog,
        {
          container: DialogContainer,
          data,
        }
      )
      .closed.pipe(map(result => !!result));
  }
}
