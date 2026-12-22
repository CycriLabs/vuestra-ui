import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { DatePicker } from '@vuestra/components/date-picker';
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
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { injectMutation, QueryClient } from '@vuestra/core/http';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import { PersonDto } from '@vuestra/persons/api';
import { PersonsClient, PersonsRepository } from '@vuestra/persons/data-access';
import {
  ProjectDto,
  ProjectState,
  ProjectStateMapping,
  ProjectType,
  ProjectTypeMapping,
  UpdateProjectDto,
} from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { personName } from '@vuestra/projects/shared';
import { format, parseISO, startOfDay } from 'date-fns';

export interface EditProjectDialogData {
  project: ProjectDto;
}

/** The format of the backend's `LocalDateTime` project dates. */
const DATE_TIME_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";

/** A picked day as the start of that day in the backend's format. */
function toLocalDateTime(date: Date | null): string | undefined {
  return date ? format(startOfDay(date), DATE_TIME_FORMAT) : undefined;
}

function fromLocalDateTime(date: string | null | undefined): Date | null {
  return date ? parseISO(date) : null;
}

/**
 * Edits title, type, status, manager and dates of a project. Closes with
 * `true` once saved. The backend keeps values that are not sent, so the
 * manager and the dates can be changed but not removed here.
 */
@Component({
  selector: 'edit-project-dialog',
  imports: [
    FormField,
    FormRoot,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CollectionSelectComponent,
    DatePicker,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    Select,
    SelectLabelDef,
    SelectOptionDef,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'projects.editProjectDialog'"
      vxDialogForm
      [formRoot]="form"
    >
      <div icon="edit" vx-dialog-title>{{ t('dialogTitle') }}</div>

      <div class="flex flex-col gap-2" vx-dialog-content>
        @if (mutation.error()) {
          <vx-api-error-box [apiError]="mutation.error()" />
        }

        <vx-form-field>
          <label for="title" vxLabel>{{ t('title') }}</label>
          <input id="title" type="text" vxInput [formField]="form.title" />
        </vx-form-field>

        <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <vx-form-field>
            <label for="type" vxLabel>{{ t('type') }}</label>
            <vx-select
              bindValue="value"
              id="type"
              [clearable]="false"
              [formField]="form.type"
              [items]="typeOptions"
            />
          </vx-form-field>

          <vx-form-field>
            <label for="state" vxLabel>{{ t('state') }}</label>
            <vx-select
              bindValue="value"
              id="state"
              [clearable]="false"
              [formField]="form.state"
              [items]="stateOptions"
            />
          </vx-form-field>
        </div>

        <vx-form-field>
          <label for="manager" vxLabel>{{ t('manager') }}</label>
          <vx-collection-select
            bindLabel="email"
            filterProperty="email"
            id="manager"
            orderByProperty="email"
            [dataLoader]="personLoader"
            [formField]="form.manager"
            [placeholder]="t('managerPlaceholder')"
            [showClear]="false"
          >
            <ng-template let-person vxSelectLabel>
              {{ name(person) }}
            </ng-template>
            <!-- with the email, which is what the search looks for -->
            <ng-template let-person vxSelectOption>
              {{ name(person) }}
              <span class="text-muted-foreground text-xs">
                {{ person.email }}
              </span>
            </ng-template>
          </vx-collection-select>
        </vx-form-field>

        <div class="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <vx-form-field>
            <label for="startDate" vxLabel>{{ t('startDate') }}</label>
            <vx-date-picker id="startDate" [formField]="form.startDate" />
          </vx-form-field>

          <vx-form-field>
            <label for="dueDate" vxLabel>{{ t('dueDate') }}</label>
            <vx-date-picker id="dueDate" [formField]="form.dueDate" />
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="mutation.isPending()"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="mutation.isPending()"
          [loading]="mutation.isPending()"
        >
          <vx-icon>save</vx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class EditProjectDialog {
  private readonly dialogRef = inject(DialogRef);
  private readonly projectsRepository = inject(ProjectsRepository);
  private readonly personsRepository = inject(PersonsRepository);
  private readonly personsClient = inject(PersonsClient);
  private readonly queryClient = inject(QueryClient);
  protected readonly data = inject<EditProjectDialogData>(DIALOG_DATA);

  protected readonly model = signal({
    title: this.data.project.title,
    type: this.data.project.type as ProjectType,
    state: this.data.project.state as ProjectState,
    manager: null as PersonDto | null,
    startDate: fromLocalDateTime(this.data.project.startDate),
    dueDate: fromLocalDateTime(this.data.project.dueDate),
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.title);
      required(schemaPath.type);
      required(schemaPath.state);
    },
    {
      submission: {
        action: async f => {
          const { title, type, state, manager, startDate, dueDate } =
            f().value();
          const payload: UpdateProjectDto = {
            title,
            type,
            state,
            manager: manager?.id,
            startDate: toLocalDateTime(startDate),
            dueDate: toLocalDateTime(dueDate),
          };

          this.mutation.mutate(
            { projectSlug: this.data.project.slug, payload },
            { onSuccess: () => this.dialogRef.close(true) }
          );
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  readonly mutation = injectMutation(() =>
    this.projectsRepository.updateProject()
  );

  protected readonly typeOptions = Object.entries(ProjectTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );
  protected readonly stateOptions = Object.entries(ProjectStateMapping)
    .filter(([value]) => value !== 'UNKNOWN')
    .map(([value, label]) => ({ value, label: translate(label) }));

  protected readonly name = personName;
  protected readonly personLoader: DataLoader<PersonDto> = params =>
    this.personsClient.read({ ...params });

  constructor() {
    const managerId = this.data.project.manager;
    if (managerId) {
      this.queryClient
        .query(this.personsRepository.person(managerId))
        .then(manager =>
          this.model.update(model =>
            model.manager ? model : { ...model, manager }
          )
        )
        .catch(() => undefined);
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
