import { Component, inject, signal } from '@angular/core';
import { form, FormRoot } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { focusFirstInvalidField } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  PROPERTY_TYPES,
  PropertyDefinition,
  PropertyType,
  SavePropertyDefinition,
} from '@vuestra/properties/api';
import { PropertyDefinitionForm } from '@vuestra/properties/ui';
import {
  propertyDefinitionSchema,
  toPropertyDefinitionModel,
  toSavePropertyDefinition,
} from '../properties-shared/property-definition-model';

export interface PropertyDefinitionDialogData {
  /** The definition to edit; creates a new one if not given. */
  definition?: PropertyDefinition;
  /** The types the entity supports; the first one is preselected. */
  types?: readonly PropertyType[];
  /** Whether values can be required, see `PropertyDefinitionForm`. */
  requirable?: boolean;
}

/**
 * Creates or edits a property definition. The type of existing definitions
 * is fixed. Closes with the definition to save, or `null` on cancel; saving
 * is up to the caller.
 */
@Component({
  selector: 'property-definition-dialog',
  imports: [
    FormRoot,
    Button,
    DialogImports,
    Icon,
    PropertyDefinitionForm,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'properties.definitionDialog'"
      [formRoot]="form"
    >
      <div icon="tune" vx-dialog-title>
        {{ t(isEdit ? 'editTitle' : 'createTitle') }}
      </div>

      <div vx-dialog-content>
        <property-definition-form
          [field]="form"
          [requirable]="requirable"
          [types]="types"
        />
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
export class PropertyDefinitionDialog {
  protected readonly dialogRef =
    inject<DialogRef<SavePropertyDefinition | null>>(DialogRef);
  private readonly data =
    inject<PropertyDefinitionDialogData | null>(DIALOG_DATA, {
      optional: true,
    }) ?? {};

  protected readonly isEdit = !!this.data.definition;
  protected readonly types = this.data.types ?? PROPERTY_TYPES;
  protected readonly requirable = this.data.requirable ?? true;

  protected readonly model = signal(
    toPropertyDefinitionModel(this.data.definition, this.types[0])
  );

  protected readonly form = form(
    this.model,
    propertyDefinitionSchema(() => this.isEdit),
    {
      submission: {
        action: async fields => {
          this.dialogRef.close(toSavePropertyDefinition(fields().value()));
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
