import { JsonPipe } from '@angular/common';
import { Component, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Checkbox } from '@eam-js/components/checkbox';
import { CollectionSelectComponent } from '@eam-js/components/collection-select';
import { DatePicker, DateRangePicker } from '@eam-js/components/date-picker';
import { FileUpload } from '@eam-js/components/file-upload';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { InteractiveDatepicker } from '@eam-js/components/interactive-datepicker';
import { RadioGroupImports } from '@eam-js/components/radio-group';
import { Select } from '@eam-js/components/select';
import { SelectButton } from '@eam-js/components/select-button';
import { Switch } from '@eam-js/components/switch';
import { TagInput } from '@eam-js/components/tag-input';
import { Textarea } from '@eam-js/components/textarea';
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
