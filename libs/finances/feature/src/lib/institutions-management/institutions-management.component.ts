import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
} from '@angular/core';
import {
  MatButton,
  MatIconButton,
  MatMiniFabButton,
} from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { AvatarComponent } from '@eam-js/components/avatar';
import { NotificationComponent } from '@eam-js/components/notification';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { InstitutionDto } from '@eam-js/finances/api';
import { CreateInstitutionDialogComponent } from '../create-institution-dialog/create-institution-dialog.component';
import { InstitutionsStore } from './institutions.store';

@Component({
  imports: [
    TranslocoDirective,
    MatButton,
    MatCardModule,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatMiniFabButton,
    AvatarComponent,
    NotificationComponent,
  ],
  selector: 'institutions-management',
  templateUrl: './institutions-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [InstitutionsStore],
})
export class InstitutionsManagementComponent {
  private readonly store = inject(InstitutionsStore);
  private readonly dialogService = inject(MatDialog);

  protected readonly entities = this.store.entities;
  protected readonly error = this.store.error;

  constructor() {
    effect(() =>
      this.store.selectedEntity()
        ? this.modifyEntity(this.store.selectedEntity()!)
        : void 0
    );
  }

  onSelect(entity: InstitutionDto) {
    this.store.selectEntity(entity);
  }

  addEntity() {
    this.dialogService
      .open<CreateInstitutionDialogComponent>(
        CreateInstitutionDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(() => this.store.reload());
  }

  modifyEntity(entity: InstitutionDto) {
    this.dialogService
      .open<CreateInstitutionDialogComponent>(
        CreateInstitutionDialogComponent,
        {
          width: '500px',
          data: { entity },
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(() => {
        this.store.deselectEntity();
        this.store.reload();
      });
  }

  refresh() {
    this.store.reload();
  }
}
