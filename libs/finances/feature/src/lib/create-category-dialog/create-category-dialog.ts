import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { createPayload, ProcessRequestDto } from '@eam-js/backend/api';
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
import { Select } from '@eam-js/components/select';
import { ApiError } from '@eam-js/core/http';
import { translateObjectSignal, TranslocoDirective } from '@eam-js/core/i18n';
import {
  CategoryClassification,
  CategoryClassifications,
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { CategoryIconSelector } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { injectTranslatedOptions } from '../utils';

export interface CreateCategoryDialogData {
  entity: CategoryDto | null;
  /** Root category of a new subcategory. */
  parent?: CategoryDto | null;
}

@Component({
  selector: 'create-category-dialog',
  imports: [
    TranslocoDirective,
    FormField,
    Badge,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    Select,
    CategoryIconSelector,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onExecute($event)">
      <div eamx-dialog-title icon="category">
        {{
          t(
            mode() === 'CREATE'
              ? 'sec-category-dialog.create-title'
              : 'sec-category-dialog.edit-title'
          )
        }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <eamx-badge
            class="text-center"
            [color]="model().color"
            [label]="translations()[model().name] || model().name"
            [prependIcon]="model().icon"
          />

          @if (parent) {
            <span class="eamx-text-muted-xs">
              {{
                t('sec-category-dialog.subcategory-of', {
                  name: translations()[parent.name] || parent.name,
                })
              }}
            </span>
          } @else if (mode() === 'CREATE') {
            <eamx-form-field>
              <label eamxLabel for="classification">
                {{ t('sec-category-dialog.classification') }}
              </label>
              <eamx-select
                bindValue="value"
                id="classification"
                [formField]="form.classification"
                [items]="classificationOptions()"
              />
              <eamx-hint>
                {{ t('sec-category-dialog.classification-hint') }}
              </eamx-hint>
            </eamx-form-field>
          }

          <eamx-form-field>
            <label eamxLabel for="name">{{ t('dialog.name') }}</label>
            <input eamxInput type="text" [formField]="form.name" />
            <eamx-hint>{{ t('sec-category-dialog.name-hint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="color">{{ t('dialog.color') }}</label>
            <input eamxInput type="color" [formField]="form.color" />
            <eamx-hint>{{ t('sec-category-dialog.color-hint') }}</eamx-hint>
          </eamx-form-field>

          <div>
            <label eamxLabel for="icon">{{ t('dialog.icon') }}</label>
            <category-icon-selector (iconSelected)="onIconSelected($event)" />
          </div>
        </div>
      </div>

      <div eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          {{ t('dialog.cancel') }}
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</eamx-icon>
          {{ t(mode() === 'CREATE' ? 'dialog.create' : 'dialog.update') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateCategoryDialog {
  private readonly service = inject(CategoriesApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateCategoryDialogData>(DIALOG_DATA);
  protected readonly parent = this.data?.parent ?? null;
  protected readonly translations = translateObjectSignal('category');

  protected readonly classificationOptions = injectTranslatedOptions(
    CategoryClassifications,
    'finances.category-classifications'
  );

  protected readonly model = signal({
    name: '',
    color: this.parent?.color ?? '#737373',
    icon: 'category',
    classification: 'EXPENSE' as CategoryClassification,
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.name);
    required(schemaPath.color);
    required(schemaPath.icon);
  });

  readonly mode = computed(() => (this.data?.entity ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }
    const { name, color, icon, classification } = this.data.entity;
    this.model.set({ name, color, icon, classification });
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
      const { classification, ...values } = f().value();
      // subcategories inherit the classification of their parent
      const payload =
        this.mode() === 'CREATE'
          ? this.parent
            ? { ...values, parentId: this.parent.id }
            : { ...values, classification }
          : values;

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
        this.error.set((err as ApiError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
