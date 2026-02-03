import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { Badge } from '@eam-js/components/badge';
import { Button } from '@eam-js/components/button';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload, ProcessRequestDto } from '@eam-js/core/processes';
import {
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { CategoryIconSelector } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';

export interface CreateCategoryDialogData {
  entity: CategoryDto | null;
}

@Component({
  selector: 'create-category-dialog',
  imports: [
    FormField,
    MatDialogModule,
    Badge,
    Button,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    CategoryIconSelector,
  ],
  template: `
    <form (submit)="onExecute($event)">
      <div mat-dialog-title>
        {{ mode() === 'CREATE' ? 'Create new category' : 'Update category' }}
      </div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <eamx-badge
            class="text-center"
            [color]="model().color"
            [label]="model().name"
            [prependIcon]="model().icon"
          />

          <eamx-form-field>
            <label eamxLabel for="name">Name</label>
            <input eamxInput type="text" [formField]="form.name" />
            <eamx-hint> Pick a short name for the category. </eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="color">Color</label>
            <input eamxInput type="color" [formField]="form.color" />
            <eamx-hint> Specify the color of your category. </eamx-hint>
          </eamx-form-field>

          <div>
            <label eamxLabel for="icon">Icon</label>
            <category-icon-selector (iconSelected)="onIconSelected($event)" />
          </div>
        </div>
      </div>

      <div mat-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          Cancel
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</eamx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCategoryDialog {
  private readonly service = inject(CategoriesApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateCategoryDialogData>(MAT_DIALOG_DATA);

  protected readonly model = signal({
    name: 'Uncategorized',
    color: '#737373',
    icon: 'category',
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.name);
    required(schemaPath.color);
    required(schemaPath.icon);
  });

  readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }
    this.model.set({ ...this.data.entity });
  }

  onIconSelected(icon: string) {
    this.model.set({
      ...this.model(),
      icon,
    });
  }

  onExecute(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const payload = f().value();

      const serviceMethod =
        this.mode() === 'CREATE'
          ? (payload: ProcessRequestDto<CreateCategoryDto>) =>
              this.service.create(payload)
          : (payload: ProcessRequestDto<UpdateCategoryDto>) =>
              this.service.update(this.data.entity!.id, payload);

      try {
        await lastValueFrom(
          (
            serviceMethod(
              createPayload({
                ...payload,
              })
            ) as Observable<unknown>
          ).pipe(indicate(this.loading.set))
        );
        this.dialogRef.close(true);
      } catch (err: unknown) {
        this.error.set((err as HttpError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
