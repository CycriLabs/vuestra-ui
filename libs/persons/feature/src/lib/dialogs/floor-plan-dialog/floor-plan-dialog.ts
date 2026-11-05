import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CreateFloorPlanDto, FloorPlanDto } from '@vuestra/persons/api';

export interface FloorPlanDialogData {
  /** The floor plan to rename; creates a new one if not given. */
  floorPlan?: FloorPlanDto;
}

/**
 * Creates a floor plan or renames one (name and building). Closes with the
 * values to save, or `null` on cancel; saving is up to the caller.
 */
@Component({
  selector: 'floor-plan-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.floorPlanDialog'"
      [formRoot]="form"
    >
      <div icon="floor" vx-dialog-title>
        {{ t(isEdit ? 'editTitle' : 'createTitle') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          <vx-form-field>
            <label for="floor-plan-name" vxLabel>{{ t('name') }}</label>
            <input
              id="floor-plan-name"
              type="text"
              vxInput
              [formField]="form.name"
            />
            <vx-hint>{{ t('nameHint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="floor-plan-building" vxLabel>
              {{ t('building') }}
            </label>
            <input
              id="floor-plan-building"
              type="text"
              vxInput
              [formField]="form.building"
            />
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button type="submit" vx-button>
          <vx-icon>{{ isEdit ? 'save' : 'add' }}</vx-icon>
          {{ t(isEdit ? 'save' : 'create') }}
        </button>
      </div>
    </form>
  `,
})
export class FloorPlanDialog {
  protected readonly dialogRef =
    inject<DialogRef<CreateFloorPlanDto | null>>(DialogRef);
  private readonly data = inject<FloorPlanDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  protected readonly isEdit = !!this.data?.floorPlan;

  protected readonly model = signal<CreateFloorPlanDto>({
    name: this.data?.floorPlan?.name ?? '',
    building: this.data?.floorPlan?.building ?? '',
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.name);
      required(schemaPath.building);
    },
    {
      submission: {
        action: async f => {
          const { name, building } = f().value();
          this.dialogRef.close({
            name: name.trim(),
            building: building.trim(),
          });
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
