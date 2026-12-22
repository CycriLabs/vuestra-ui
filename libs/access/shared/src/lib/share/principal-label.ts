import { Component, input } from '@angular/core';
import { PrincipalDto } from '@vuestra/access/api';
import { Avatar } from '@vuestra/components/avatar';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { provideAccessI18nScope } from '../i18n';

/** Avatar, name and email of a person or organization. */
@Component({
  selector: 'principal-label',
  imports: [Avatar, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'access'">
      @let p = principal();
      @let organization = p.type === 'ORGANIZATION';
      <vx-avatar
        aria-hidden="true"
        class="text-primary shrink-0"
        shortLabel
        size="s"
        [icon]="organization ? 'apartment' : p.unknown ? 'person' : undefined"
        [label]="organization || p.unknown ? undefined : (p.name ?? undefined)"
        [shape]="organization ? 'square' : 'circle'"
      />
      <span class="flex min-w-0 flex-col">
        @if (p.unknown) {
          <span class="text-muted-foreground truncate text-sm italic">
            {{ t(organization ? 'unknownOrganization' : 'unknownPerson') }}
          </span>
        } @else {
          <span class="truncate text-sm font-medium">{{ p.name }}</span>
          @if (p.email) {
            <span class="text-muted-foreground truncate text-xs">
              {{ p.email }}
            </span>
          }
        }
      </span>
    </ng-container>
  `,
  providers: [provideAccessI18nScope()],
  host: { class: 'flex min-w-0 items-center gap-2' },
})
export class PrincipalLabel {
  readonly principal = input.required<PrincipalDto>();
}
