import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { RoleDto } from '@vuestra/access/api';
import { ACCESS_KEYS, AccessApiService } from '@vuestra/access/data-access';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Checkbox } from '@vuestra/components/checkbox';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Textarea } from '@vuestra/components/textarea';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { lastValueFrom } from 'rxjs';
import { groupPermissions } from './permission-groups';
import { RoleActions } from './role-actions';
import { roleSchema } from './role-schema';

/** Changes name, description and permissions of a role. */
@Component({
  selector: 'role-form',
  imports: [
    ApiErrorBox,
    Button,
    CardImports,
    Checkbox,
    FormField,
    FormFieldImports,
    FormRoot,
    Icon,
    Input,
    LoadingButtonDirective,
    SkeletonDirective,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'roles'"
      role="region"
      [attr.aria-label]="t('settings')"
    >
      <vx-card-header>
        <vx-card-title>{{ t('settings') }}</vx-card-title>
      </vx-card-header>
      <vx-card-content>
        <form class="flex flex-col gap-6" [formRoot]="form">
          @if (mutation.error()) {
            <vx-api-error-box [apiError]="mutation.error()" />
          }

          <vx-form-field>
            <label for="role-name" vxLabel>{{ t('name') }}</label>
            <input
              autocomplete="off"
              id="role-name"
              type="text"
              vxInput
              [formField]="form.name"
            />
            @if (role().system) {
              <vx-hint>{{ t('systemHint') }}</vx-hint>
            }
          </vx-form-field>
          <vx-form-field>
            <label for="role-description" vxLabel>{{ t('description') }}</label>
            <textarea
              id="role-description"
              vxTextarea
              [formField]="form.description"
            ></textarea>
          </vx-form-field>

          <section
            aria-labelledby="role-permissions"
            class="flex flex-col gap-4"
          >
            <h3 class="text-base font-semibold" id="role-permissions">
              {{ t('permissions') }}
            </h3>
            @if (role().allPermissions) {
              <p class="text-muted-foreground text-sm">
                {{ t('allPermissionsHint') }}
              </p>
            } @else if (catalogQuery.isError()) {
              <vx-api-error-box [query]="catalogQuery" />
            } @else if (catalogQuery.isSuccess()) {
              <div class="grid gap-6 sm:grid-cols-2">
                @for (group of groups(); track group.module) {
                  <fieldset class="flex flex-col gap-2">
                    <legend class="mb-2 text-sm font-medium">
                      {{ group.label ? t(group.label) : group.module }}
                    </legend>
                    @for (option of group.permissions; track option.key) {
                      <div class="flex items-center gap-2">
                        <vx-checkbox
                          [checked]="granted().has(option.key)"
                          [id]="'role-' + option.key"
                          (checkedChange)="onPermission(option.key, $event)"
                        />
                        <label class="text-sm" [for]="'role-' + option.key">
                          {{
                            option.label ? t(option.label) : option.description
                          }}
                        </label>
                      </div>
                    }
                  </fieldset>
                }
              </div>
            } @else {
              <div *vxSkeleton="true; height: '120px'"></div>
            }
          </section>

          <div class="flex justify-end">
            <button
              type="submit"
              vx-button
              [disabled]="mutation.isPending() || !ready()"
              [loading]="mutation.isPending()"
            >
              <vx-icon>save</vx-icon> {{ t('save') }}
            </button>
          </div>
        </form>
      </vx-card-content>
    </vx-card>
  `,
  host: { class: 'block' },
})
export class RoleForm {
  readonly role = input.required<RoleDto>();

  private readonly client = inject(AccessApiService);
  protected readonly mutation = inject(RoleActions).updateMutation;

  protected readonly catalogQuery = injectQuery(() => ({
    queryKey: ACCESS_KEYS.permissions(),
    queryFn: () => lastValueFrom(this.client.permissions()),
  }));
  private readonly catalog = computed(
    () => this.catalogQuery.data()?.data ?? []
  );
  protected readonly groups = computed(() => groupPermissions(this.catalog()));
  /** Saving without the catalog could drop permissions. */
  protected readonly ready = computed(
    () => this.role().allPermissions || this.catalogQuery.isSuccess()
  );

  // only another role replaces the input, not the same one loaded again, e.g.
  // after assigning a person
  private readonly model = linkedSignal<
    string,
    { name: string; description: string }
  >({
    source: () => this.role().id,
    computation: () => ({
      name: this.role().name,
      description: this.role().description ?? '',
    }),
  });
  protected readonly granted = linkedSignal<string, ReadonlySet<string>>({
    source: () => this.role().id,
    computation: () => new Set(this.role().permissions),
  });

  protected readonly form = form(
    this.model,
    roleSchema(() => this.role().system),
    {
      submission: {
        action: async f => {
          try {
            await this.mutation.mutateAsync({
              id: this.role().id,
              role: { ...f().value(), permissions: this.permissions() },
            });
          } catch {
            // shown above the form
          }
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected onPermission(key: string, granted: boolean) {
    const keys = new Set(this.granted());
    if (granted) {
      keys.add(key);
    } else {
      keys.delete(key);
    }
    this.granted.set(keys);
  }

  /** The backend rejects permissions that are not in the catalog any more. */
  private permissions(): string[] {
    return this.catalog()
      .map(({ key }) => key)
      .filter(key => this.granted().has(key));
  }
}
