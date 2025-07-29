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
import { MerchantDto } from '@eam-js/finances/api';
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
    NotificationComponent,
  ],
  selector: 'merchants-management',
  templateUrl: './merchants-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [MerchantsStore],
})
export class MerchantsManagementComponent {
  private readonly store = inject(MerchantsStore);
  private readonly dialogService = inject(MatDialog);

  merchants = this.store.entities;
  error = this.store.error;

  constructor() {
    effect(() =>
      this.store.selectedEntity()
        ? this.modifyMerchant(this.store.selectedEntity()!)
        : void 0
    );
  }

  onSelectMerchant(merchant: MerchantDto) {
    this.store.selectEntity(merchant);
  }

  addMerchant() {
    this.dialogService
      .open<CreateMerchantDialogComponent>(CreateMerchantDialogComponent, {
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .subscribe(() => this.store.reload());
  }

  modifyMerchant(merchant: MerchantDto) {
    this.dialogService
      .open<CreateMerchantDialogComponent>(CreateMerchantDialogComponent, {
        width: '500px',
        data: { merchant },
        disableClose: true,
      })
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
