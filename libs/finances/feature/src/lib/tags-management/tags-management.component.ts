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
import { TagDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import {
  CreateTagDialogComponent,
  CreateTagDialogComponentData,
} from '../create-tag-dialog/create-tag-dialog.component';
import { TagsStore } from './tags.store';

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
  selector: 'tags-management',
  templateUrl: './tags-management.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [TagsStore],
})
export class TagsManagementComponent {
  private readonly store = inject(TagsStore);
  private readonly dialogService = inject(MatDialog);

  protected readonly query = this.store.tags;
  protected readonly entities = this.store.entities;
  protected readonly error = this.store.error;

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
      .open<CreateTagDialogComponent, void, boolean>(CreateTagDialogComponent, {
        width: '500px',
        disableClose: true,
      })
      .afterClosed()
      .pipe(truthy())
      .subscribe(() => this.store.reload());
  }

  onSelect(entity: TagDto) {
    this.store.selectEntity(entity);
  }

  onRefresh() {
    this.store.reload();
  }

  onModify(entity: TagDto) {
    this.dialogService
      .open<CreateTagDialogComponent, CreateTagDialogComponentData, boolean>(
        CreateTagDialogComponent,
        {
          width: '500px',
          data: { entity },
          disableClose: true,
        }
      )
      .afterClosed()
      .subscribe(result => {
        this.store.deselectEntity();
        if (result) {
          this.store.reload();
        }
      });
  }
}
