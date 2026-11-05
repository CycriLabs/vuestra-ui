import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Checkbox } from '@vuestra/components/checkbox';
import { CollectionSelectComponent } from '@vuestra/components/collection-select';
import { DatePicker, DateRangePicker } from '@vuestra/components/date-picker';
import { FileUpload } from '@vuestra/components/file-upload';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { InteractiveDatepicker } from '@vuestra/components/interactive-datepicker';
import { RadioGroupImports } from '@vuestra/components/radio-group';
import { Select } from '@vuestra/components/select';
import { SelectButton } from '@vuestra/components/select-button';
import { Switch } from '@vuestra/components/switch';
import { TagInput } from '@vuestra/components/tag-input';
import { Textarea } from '@vuestra/components/textarea';
import {
  COUNTRIES,
  formBlockSchema,
  FormBlockModel,
  initialFormBlockModel,
  LANGUAGES,
  loadTeams,
  PLANS,
  TIMEZONES,
} from './form-block-model';

/**
 * A complete signal form with every form component, to check layout,
 * validation, disabled/read-only state and submit behaviour in one place.
 */
@Component({
  selector: 'form-block',
  imports: [
    Button,
    CardImports,
    Checkbox,
    CollectionSelectComponent,
    DatePicker,
    DateRangePicker,
    FileUpload,
    FormField,
    FormFieldImports,
    FormRoot,
    Input,
    InteractiveDatepicker,
    JsonPipe,
    RadioGroupImports,
    Select,
    SelectButton,
    Switch,
    TagInput,
    Textarea,
  ],
  templateUrl: './form-block.html',
  host: {
    class: 'flex flex-col gap-6 rounded-lg border p-6',
  },
})
export class FormBlock {
  protected readonly countries = COUNTRIES;
  protected readonly languages = LANGUAGES;
  protected readonly timezones = TIMEZONES;
  protected readonly plans = PLANS;
  protected readonly loadTeams = loadTeams;

  protected readonly disabledState = signal(false);
  protected readonly readonlyState = signal(false);

  protected readonly model = signal<FormBlockModel>(initialFormBlockModel());
  protected readonly form = form(
    this.model,
    formBlockSchema({
      disabled: this.disabledState,
      readonly: this.readonlyState,
    }),
    {
      submission: {
        action: async field => {
          this.submitted.set(this.toPreview(field().value()));
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected readonly submitted = signal<unknown>(null);

  protected reset() {
    this.form().reset(initialFormBlockModel());
    this.submitted.set(null);
  }

  /** Files have no enumerable properties, so `json` would print `{}`. */
  private toPreview(value: FormBlockModel) {
    return {
      ...value,
      attachments: value.attachments.map(
        file => `${file.name} (${file.size} B)`
      ),
    };
  }
}
