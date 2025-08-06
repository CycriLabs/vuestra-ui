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
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { MerchantDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { CreateMerchantDialogComponent } from '../create-merchant-dialog/create-merchant-dialog.component';
import { MerchantsStore } from './merchants.store';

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
    EmptyState,
    HeadingActionsPortalComponent,
    NotificationComponent,
    SkeletonComponent,
  ],
  selector: 'merchants-management',
  templateUrl: './merchants-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MerchantsStore],
})
export class MerchantsManagementComponent {
  private readonly store = inject(MerchantsStore);
  private readonly dialogService = inject(MatDialog);

  query = this.store.merchants;
  entities = this.store.entities;
  error = this.store.error;

  constructor() {
    effect(() => {
      const selectedEntity = this.store.selectedEntity();
      if (selectedEntity) {
        this.onModify(selectedEntity);
      }
    });
  }

  onCreate() {
    this.dialogService
      .open<CreateMerchantDialogComponent>(CreateMerchantDialogComponent, {
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: MerchantDto) {
    this.store.selectEntity(entity);
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: MerchantDto) {
    this.dialogService
      .open<CreateMerchantDialogComponent>(CreateMerchantDialogComponent, {
        width: '500px',
        data: { entity },
        disableClose: true,
      })
      .afterClosed()
      .subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }
}
