import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { map, Observable } from 'rxjs';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData,
} from './confirmation-dialog.component';
import { ConfirmationDialogModule } from './confirmation-dialog.module';

@Injectable({ providedIn: ConfirmationDialogModule })
export class ConfirmationService {
  constructor(private readonly dialogSvc: MatDialog) {}

  open(data: ConfirmationDialogData): Observable<boolean> {
    return this.dialogSvc
      .open<ConfirmationDialogComponent, ConfirmationDialogData, boolean>(
        ConfirmationDialogComponent,
        {
          data,
        }
      )
      .afterClosed()
      .pipe(map(result => !!result));
  }
}
