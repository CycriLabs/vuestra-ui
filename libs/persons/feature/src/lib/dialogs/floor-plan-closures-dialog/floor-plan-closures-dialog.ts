import { Component, inject } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import {
  CreateFloorPlanClosureDto,
  FloorPlanClosureDto,
  FloorPlanDto,
} from '@vuestra/persons/api';
import {
  DESK_BOOKINGS_KEYS,
  FLOOR_PLANS_KEYS,
  FloorPlansApiService,
} from '@vuestra/persons/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { parseEmploymentDate } from '../employee-dialog/employment-model';
import { FloorPlanClosureForm } from './floor-plan-closure-form';

const I18N = 'persons.floorPlanClosuresDialog';

export interface FloorPlanClosuresDialogData {
  organizationId: string;
  floorPlan: FloorPlanDto;
}

/**
 * The upcoming closures of a floor plan, during which its desks cannot be
 * booked. Admins and owners add closures with an optional reason shown to
 * employees, and remove them once confirmed.
 */
@Component({
  selector: 'floor-plan-closures-dialog',
  imports: [
    ApiErrorBox,
    Button,
    DialogImports,
    FloorPlanClosureForm,
    Icon,
    SkeletonComponent,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.floorPlanClosuresDialog'">
      <div icon="event_busy" vx-dialog-title>
        {{ t('title', { floorPlan: data.floorPlan.name }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          <section class="flex flex-col gap-2" [attr.aria-label]="t('list')">
            @if (closuresQuery.isPending()) {
              <vx-skeleton height="40px" />
            } @else if (closuresQuery.isError()) {
              <vx-api-error-box [query]="closuresQuery" />
            } @else {
              @for (closure of closuresQuery.data(); track closure.id) {
                <div
                  class="flex items-center justify-between gap-3 rounded-md border px-3 py-2"
                  data-closure
                >
                  <div class="flex min-w-0 flex-col">
                    <span class="font-medium tabular-nums">
                      {{ period(closure) }}
                    </span>
                    @if (closure.reason) {
                      <span class="text-muted-foreground truncate text-sm">
                        {{ closure.reason }}
                      </span>
                    }
                  </div>
                  <button
                    size="icon"
                    variant="none"
                    vx-button
                    [attr.aria-label]="t('remove', { period: period(closure) })"
                    [disabled]="removeMutation.isPending()"
                    (click)="onRemove(closure)"
                  >
                    <vx-icon>delete</vx-icon>
                  </button>
                </div>
              } @empty {
                <p class="text-muted-foreground text-sm">{{ t('empty') }}</p>
              }
            }
          </section>

          <floor-plan-closure-form [save]="add" />
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('close') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class FloorPlanClosuresDialog {
  protected readonly dialogRef = inject<DialogRef<void>>(DialogRef);
  protected readonly data = inject<FloorPlanClosuresDialogData>(DIALOG_DATA);
  private readonly floorPlansService = inject(FloorPlansApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly toastService = inject(ToastService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly localeService = inject(TranslocoLocaleService);

  protected readonly closuresQuery = injectQuery(() => ({
    queryKey: FLOOR_PLANS_KEYS.closures(
      this.data.organizationId,
      this.data.floorPlan.id
    ),
    queryFn: () =>
      lastValueFrom(
        this.floorPlansService.closures(
          this.data.organizationId,
          this.data.floorPlan.id
        )
      ),
  }));

  private readonly addMutation = injectMutation(() => ({
    mutationFn: (closure: CreateFloorPlanClosureDto) =>
      lastValueFrom(
        this.floorPlansService.addClosure(
          this.data.organizationId,
          this.data.floorPlan.id,
          createPayload(closure)
        )
      ),
    onSuccess: () => this.changed('added'),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.add`,
        message: error.message,
      }),
  }));

  protected readonly removeMutation = injectMutation(() => ({
    mutationFn: (closure: FloorPlanClosureDto) =>
      lastValueFrom(
        this.floorPlansService.removeClosure(
          this.data.organizationId,
          this.data.floorPlan.id,
          closure.id
        ),
        { defaultValue: undefined }
      ),
    onSuccess: () => this.changed('removed'),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.remove`,
        message: error.message,
      }),
  }));

  /** Adds a closure; the form is reset once it is stored. */
  protected readonly add = (closure: CreateFloorPlanClosureDto) =>
    this.addMutation.mutateAsync(closure);

  /** E.g. "Dec 24, 2026 – Dec 31, 2026", or a single day. */
  protected period(closure: FloorPlanClosureDto): string {
    const from = this.date(closure.from);
    const until = this.date(closure.until);
    return from === until ? from : `${from} – ${until}`;
  }

  protected onRemove(closure: FloorPlanClosureDto) {
    this.confirmationService
      .open({
        title: `${I18N}.removeConfirmation.title`,
        message: `${I18N}.removeConfirmation.message`,
        params: { period: this.period(closure) },
      })
      .pipe(truthy())
      .subscribe(() => this.removeMutation.mutate(closure));
  }

  /** The closures show up in the floor plans and on the booking page. */
  private changed(notification: 'added' | 'removed') {
    this.toastService.success({
      message: `${I18N}.notifications.${notification}`,
    });
    this.queryClient.invalidateQueries({
      queryKey: FLOOR_PLANS_KEYS.organization(this.data.organizationId),
    });
    this.queryClient.invalidateQueries({ queryKey: DESK_BOOKINGS_KEYS.all() });
  }

  private date(value: string): string {
    const date = parseEmploymentDate(value);
    return date
      ? this.localeService.localizeDate(date, undefined, {
          dateStyle: 'medium',
        })
      : value;
  }
}
