import { Component, input, output } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DeskSuggestionDto } from '@vuestra/persons/api';
import { personName } from './desk-booking-model';

/**
 * Free desks close to favourite colleagues who are in the office on the
 * booking date, closest first; selecting one shows it on its plan.
 */
@Component({
  selector: 'desk-booking-suggestions',
  imports: [CardImports, Icon, TranslocoDirective],
  template: `
    <vx-card
      *transloco="let t; prefix: 'persons.deskBooking.suggestions'"
      class="gap-3 py-4"
      role="region"
      [attr.aria-label]="t('title')"
    >
      <vx-card-header class="gap-1 px-4">
        <vx-card-title class="flex items-center gap-2">
          <vx-icon class="text-amber-500">star</vx-icon> {{ t('title') }}
        </vx-card-title>
      </vx-card-header>
      <vx-card-content class="px-4">
        <ul class="flex flex-col gap-1">
          @for (
            suggestion of suggestions();
            track suggestion.desk.deskId + suggestion.colleague.id
          ) {
            <li>
              <button
                class="hover:bg-muted flex w-full cursor-pointer flex-col rounded-md px-2 py-1.5 text-start"
                data-test="suggestion"
                type="button"
                (click)="selectDesk.emit(suggestion)"
              >
                <span class="flex items-baseline justify-between gap-2">
                  <span class="font-medium">{{ suggestion.desk.number }}</span>
                  <span class="text-muted-foreground truncate text-sm">
                    {{ location(suggestion) }}
                  </span>
                </span>
                <span class="text-muted-foreground text-sm">
                  {{
                    t('near', {
                      name: name(suggestion.colleague),
                      desk: suggestion.colleagueDeskNumber,
                    })
                  }}
                </span>
              </button>
            </li>
          }
        </ul>
      </vx-card-content>
    </vx-card>
  `,
})
export class DeskSuggestions {
  readonly suggestions = input.required<DeskSuggestionDto[]>();
  readonly selectDesk = output<DeskSuggestionDto>();

  protected readonly name = personName;

  protected location(suggestion: DeskSuggestionDto): string {
    return [suggestion.desk.floorPlanName, suggestion.desk.floorName]
      .filter(Boolean)
      .join(' · ');
  }
}
