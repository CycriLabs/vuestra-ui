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
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { AvatarComponent } from '@eam-js/components/avatar';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto, AccountStatus } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { AccountsStore } from '../accounts.store';
import {
  CreateAccountDialogComponent,
  CreateAccountDialogData,
} from '../create-account-dialog/create-account-dialog.component';

@Component({
  imports: [
    TranslocoDirective,
    MatButton,
    MatCardModule,
    MatDivider,
    MatIcon,
    MatIconButton,
    MatSlideToggle,
    MatMiniFabButton,
    AvatarComponent,
  ],
  selector: 'portfolio-management',
  templateUrl: './portfolio-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PortfolioManagementComponent {
  private readonly store = inject(AccountsStore);
  private readonly dialogService = inject(MatDialog);

  protected readonly entities = this.store.entities;

  constructor() {
    effect(() =>
      this.store.selectedEntity()
        ? this.modify(this.store.selectedEntity()!)
        : void 0
    );
  }

  onStatusChange(entity: AccountDto) {
    this.store.statusMutation.mutate({
      id: entity.id,
      payload: {
        status:
          entity.status === 'ACTIVE'
            ? AccountStatus.INACTIVE
            : AccountStatus.ACTIVE,
      },
    });
  }

  onSelect(entity: AccountDto) {
    this.store.selectEntity(entity);
  }

  add() {
    this.dialogService
      .open<CreateAccountDialogComponent, void, boolean>(
        CreateAccountDialogComponent,
        {
          width: '500px',
          disableClose: true,
        }
      )
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  modify(entity: AccountDto) {
    this.dialogService
      .open<CreateAccountDialogComponent, CreateAccountDialogData, boolean>(
        CreateAccountDialogComponent,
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
