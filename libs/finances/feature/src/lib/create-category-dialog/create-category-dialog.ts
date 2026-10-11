import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { Badge } from '@eam-js/components/badge';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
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
    Badge,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    CategoryIconSelector,
  ],
  template: `
    <form (submit)="onExecute($event)">
      <div vx-dialog-title>
        {{ mode() === 'CREATE' ? 'Create new category' : 'Update category' }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <vx-badge
            class="text-center"
            [color]="model().color"
            [label]="model().name"
            [prependIcon]="model().icon"
          />

          <vx-form-field>
            <label for="name" vxLabel>Name</label>
            <input type="text" vxInput [formField]="form.name" />
            <vx-hint> Pick a short name for the category. </vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="color" vxLabel>Color</label>
            <input type="color" vxInput [formField]="form.color" />
            <vx-hint> Specify the color of your category. </vx-hint>
          </vx-form-field>

          <div>
            <label for="icon" vxLabel>Icon</label>
            <category-icon-selector (iconSelected)="onIconSelected($event)" />
          </div>
        </div>
      </div>

      <div vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          Cancel
        </button>
        <button type="submit" vx-button [loading]="loading()">
          <vx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</vx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCategoryDialog {
  private readonly service = inject(CategoriesApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateCategoryDialogData>(DIALOG_DATA);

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
