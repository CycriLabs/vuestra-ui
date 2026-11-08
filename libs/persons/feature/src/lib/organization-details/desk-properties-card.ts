import {
  Component,
  computed,
  inject,
  Injector,
  input,
  signal,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import {
  DESK_PROPERTY_TYPES,
  DESK_TYPES,
  DeskType,
  DeskTypeIcons,
  OrganizationDto,
} from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  DeskPropertiesRepository,
  FLOOR_PLANS_KEYS,
} from '@vuestra/persons/data-access';
import {
  PropertyDefinition,
  SavePropertyDefinition,
} from '@vuestra/properties/api';
import {
  PropertyDefinitionDialog,
  PropertyDefinitionDialogData,
  propertyErrorMessages,
} from '@vuestra/properties/shared';
import { PropertyDefinitionsList } from '@vuestra/properties/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';

const I18N = 'persons.deskProperties';

/**
 * The properties of the desks of an organization per desk type, e.g. a
 * monitor for desks or a charging station for parking spaces, which desks get
 * values for in the floor plan editor and bookings filter by. Admins and owners of an active organization add, edit,
 * reorder and delete them; admins and owners of archived ones see them.
 */
@Component({
  selector: 'organization-desk-properties',
  imports: [
    ApiErrorBox,
    Button,
    CardImports,
    Icon,
    PropertyDefinitionsList,
    SelectButtonImports,
    SkeletonComponent,
    TranslocoDirective,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.deskProperties'"
      class="gap-4 py-4"
      role="region"
      [attr.aria-label]="t('title')"
    >
      <vx-card-header class="gap-1 px-4">
        <vx-card-title>{{ t('title') }}</vx-card-title>
        <vx-card-subtitle>{{ t('subtitle') }}</vx-card-subtitle>
        <vx-select-button
          class="mt-2 flex-wrap self-start"
          data-test="desk-property-type"
          size="sm"
          [attr.aria-label]="t('type')"
          [value]="type()"
          (valueChange)="setType($any($event))"
        >
          @for (deskType of types; track deskType) {
            <vx-select-button-option
              [icon]="typeIcons[deskType]"
              [value]="deskType"
            >
              {{ t('types.' + deskType) }}
            </vx-select-button-option>
          }
        </vx-select-button>
        @if (canManage()) {
          <button
            class="self-start"
            data-test="add-desk-property"
            size="sm"
            vx-button
            [disabled]="saving()"
            (click)="onAdd()"
          >
            <vx-icon>add</vx-icon> {{ t('add') }}
          </button>
        }
      </vx-card-header>

      <vx-card-content class="px-4">
        @if (definitionsQuery.isPending()) {
          <vx-skeleton height="48px" />
        } @else if (definitionsQuery.isError()) {
          <vx-api-error-box [query]="definitionsQuery" />
        } @else if (definitions().length) {
          <property-definitions-list
            [definitions]="definitions()"
            [editable]="canManage() && !saving()"
            (edit)="onEdit($event)"
            (remove)="onDelete($event)"
            (reorder)="reorderMutation.mutate($event)"
          />
        } @else {
          <p class="text-muted-foreground text-sm">{{ t('empty') }}</p>
        }
      </vx-card-content>
    </vx-card>
  `,
})
export class DeskPropertiesCard {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly repository = inject(DeskPropertiesRepository);

  readonly organization = input.required<OrganizationDto>();

  protected readonly types = DESK_TYPES;
  protected readonly typeIcons = DeskTypeIcons;
  /** The desk type whose properties are shown. */
  protected readonly type = signal<DeskType>('DESK');
  private readonly path = computed(() =>
    DeskPropertiesRepository.path(this.organization().id, this.type())
  );

  /** Admins and owners change the properties of active organizations. */
  protected readonly canManage = computed(() => {
    const organization = this.organization();
    return (
      organization.status === 'ACTIVE' && organization.myRole !== 'EMPLOYEE'
    );
  });

  protected readonly definitionsQuery = injectQuery(() =>
    this.repository.definitions(this.path())
  );
  protected readonly definitions = computed(
    () => this.definitionsQuery.data() ?? []
  );

  private readonly createMutation = injectMutation(() => ({
    mutationFn: (definition: SavePropertyDefinition) =>
      lastValueFrom(this.repository.create(this.path(), definition)),
    ...this.feedback('created', 'create'),
  }));

  private readonly updateMutation = injectMutation(() => ({
    mutationFn: ({
      key,
      definition,
    }: {
      key: string;
      definition: SavePropertyDefinition;
    }) => lastValueFrom(this.repository.update(this.path(), key, definition)),
    ...this.feedback('updated', 'update'),
  }));

  private readonly deleteMutation = injectMutation(() => ({
    mutationFn: (definition: PropertyDefinition) =>
      lastValueFrom(this.repository.delete(this.path(), definition.key), {
        defaultValue: undefined,
      }),
    ...this.feedback('deleted', 'delete'),
  }));

  /** Shows the new order at once and resets it if it is rejected. */
  protected readonly reorderMutation = injectMutation(() => ({
    mutationFn: (keys: string[]) =>
      lastValueFrom(this.repository.reorder(this.path(), keys)),
    onMutate: (keys: string[]) => {
      const queryKey = this.repository.queryKey(this.path());
      const previous =
        this.queryClient.getQueryData<PropertyDefinition[]>(queryKey);
      this.queryClient.setQueryData<PropertyDefinition[]>(queryKey, defs =>
        keys
          .map(key => defs?.find(def => def.key === key))
          .filter((def): def is PropertyDefinition => !!def)
      );
      return { previous };
    },
    onError: (
      error: ApiError,
      _: string[],
      context?: { previous?: PropertyDefinition[] }
    ) => {
      this.queryClient.setQueryData(
        this.repository.queryKey(this.path()),
        context?.previous
      );
      this.failed('reorder', error);
    },
    onSettled: () => this.invalidate(),
  }));

  protected readonly saving = computed(
    () =>
      this.createMutation.isPending() ||
      this.updateMutation.isPending() ||
      this.deleteMutation.isPending() ||
      this.reorderMutation.isPending()
  );

  protected setType(type: DeskType | null) {
    if (type) this.type.set(type);
  }

  protected onAdd() {
    this.openDialog({}).subscribe(definition =>
      this.createMutation.mutate(definition)
    );
  }

  protected onEdit(current: PropertyDefinition) {
    this.openDialog({ definition: current }).subscribe(definition =>
      this.updateMutation.mutate({ key: current.key, definition })
    );
  }

  /** The backend removes the values of the property from all desks at once. */
  protected onDelete(definition: PropertyDefinition) {
    this.confirmationService
      .open({
        title: `${I18N}.deleteConfirmation.title`,
        message: `${I18N}.deleteConfirmation.message`,
        params: { name: definition.name },
      })
      .pipe(truthy())
      .subscribe(() => this.deleteMutation.mutate(definition));
  }

  private openDialog(
    data: PropertyDefinitionDialogData
  ): Observable<SavePropertyDefinition> {
    return this.dialogService
      .open<SavePropertyDefinition | null, PropertyDefinitionDialogData>(
        PropertyDefinitionDialog,
        {
          injector: this.injector,
          data: { ...data, types: DESK_PROPERTY_TYPES, requirable: false },
        }
      )
      .closed.pipe(truthy());
  }

  private feedback(success: string, failure: string) {
    return {
      onSuccess: (definition: PropertyDefinition | void) => {
        this.toastService.success({
          message: `${I18N}.notifications.${success}`,
          params: { name: definition?.name },
        });
        this.invalidate();
      },
      onError: (error: ApiError) => this.failed(failure, error),
    };
  }

  /** The editor, the desks and the booking page show the properties. */
  private invalidate() {
    this.queryClient.invalidateQueries({
      queryKey: this.repository.queryKey(this.path()),
    });
    this.queryClient.invalidateQueries({
      queryKey: FLOOR_PLANS_KEYS.organization(this.organization().id),
    });
    this.queryClient.invalidateQueries({ queryKey: DESK_BOOKINGS_KEYS.all() });
  }

  private failed(failure: string, error: ApiError) {
    const messages = propertyErrorMessages(error, (key, params) =>
      this.transloco.translate(key, params)
    );
    this.toastService.error({
      title: `${I18N}.errors.${failure}`,
      message: messages.length ? messages.join(' ') : error.message,
    });
  }
}
