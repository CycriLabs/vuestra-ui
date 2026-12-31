import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
} from '@angular/core';
import {
  AccessDto,
  AclEntryDto,
  Permission,
  PERMISSIONS,
  PrincipalDto,
  TransferOwnershipDto,
  UpdateAccessDto,
  Visibility,
} from '@vuestra/access/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { Hint, Label } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import {
  injectMutation,
  injectQuery,
  QueryClient,
  QueryKey,
} from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { lastValueFrom, Observable } from 'rxjs';
import { provideAccessI18nScope } from '../i18n';
import { injectCurrentPrincipal } from './current-principal';
import { PrincipalLabel } from './principal-label';
import { PrincipalPicker } from './principal-picker';
import {
  isSamePrincipal,
  keepsManage,
  ownerChanged,
  rebase,
  remainingEntries,
  ShareDraft,
  toDraft,
  toUpdate,
  withEntry,
} from './share-draft';
import { VisibilitySelect } from './visibility-select';

/** Reads and changes the access of one entity for {@link ShareDialog}. */
export interface ShareAdapter {
  readonly queryKey: QueryKey;
  read(): Observable<AccessDto>;
  update(access: UpdateAccessDto): Observable<AccessDto>;
  transferOwnership(owner: TransferOwnershipDto): Observable<AccessDto>;
}

export interface ShareDialogData {
  /** Name of the entity, for the title. */
  name: string;
  adapter: ShareAdapter;
}

/**
 * Changes owner, visibility and entries of an entity the user manages. Closes
 * with the saved access, whose `myPermission` is missing if the user has no
 * access any more, or `undefined` if nothing was saved.
 *
 * @example
 * dialog.open<AccessDto, ShareDialogData>(ShareDialog, {
 *   data: { name: project.title, adapter },
 * });
 */
@Component({
  selector: 'share-dialog',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    DialogImports,
    Hint,
    Icon,
    Label,
    LoadingButtonDirective,
    NotificationBox,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    SkeletonDirective,
    PrincipalLabel,
    PrincipalPicker,
    VisibilitySelect,
  ],
  template: `
    <ng-container *transloco="let a; prefix: 'access'">
      <ng-container *transloco="let t; prefix: 'access.shareDialog'">
        <div icon="group_add" vx-dialog-title>
          {{ t('title', { name: data.name }) }}
        </div>

        <div
          class="flex flex-col gap-5"
          vx-dialog-content
          [attr.inert]="mutation.isPending() ? '' : null"
          [class.opacity-60]="mutation.isPending()"
        >
          @if (mutation.error()) {
            <vx-api-error-box [apiError]="mutation.error()" />
          }

          @if (query.isError()) {
            <vx-api-error-box [query]="query" />
          } @else if (draft(); as draft) {
            <section class="flex flex-col gap-2">
              <span class="text-sm font-medium">{{ t('owner') }}</span>
              <div class="flex min-h-9 items-center gap-2">
                @if (draft.owner; as owner) {
                  <principal-label class="flex-1" [principal]="owner" />
                } @else {
                  <span class="text-muted-foreground flex-1 text-sm">
                    {{ t('noOwner') }}
                  </span>
                }
                @if (transferring()) {
                  <button
                    id="share-owner-action"
                    size="sm"
                    type="button"
                    variant="outline"
                    vx-button
                    (click)="onKeepOwner()"
                  >
                    {{ t('keepOwner') }}
                  </button>
                } @else {
                  <button
                    id="share-owner-action"
                    size="sm"
                    type="button"
                    variant="outline"
                    vx-button
                    (click)="onChangeOwner()"
                  >
                    {{ t('changeOwner') }}
                  </button>
                }
              </div>
              @if (choosingOwner()) {
                <principal-picker
                  id="share-owner"
                  [exclude]="draft.owner ? [draft.owner] : []"
                  [extra]="me()"
                  [placeholder]="t('newOwner')"
                  (picked)="onOwner($event)"
                />
              }
              @if (transferHint(); as hint) {
                @if (hint.key === 'ownEntryChanged') {
                  <vx-notification-box type="warning">
                    {{ t(hint.key) }}
                  </vx-notification-box>
                } @else {
                  <vx-hint>
                    {{ t(hint.key, { name: nameOf(hint.principal, a) }) }}
                  </vx-hint>
                }
              }
            </section>

            <visibility-select
              id="share-visibility"
              [visibility]="draft.visibility"
              (visibilityChange)="onVisibility($event)"
            />

            <section class="flex flex-col gap-2">
              <label for="share-add" vxLabel>{{ t('sharedWith') }}</label>
              <principal-picker
                id="share-add"
                [exclude]="withAccess()"
                [placeholder]="t('add')"
                (picked)="onAdd($event)"
              />
              <vx-hint>{{ t('addHint') }}</vx-hint>

              <ul class="flex flex-col gap-2">
                @for (entry of entries(); track entry.principal.id) {
                  @let name = nameOf(entry.principal, a);
                  <li class="flex items-center gap-2">
                    <principal-label
                      class="flex-1"
                      [principal]="entry.principal"
                    />
                    <vx-select
                      class="w-40 shrink-0"
                      [ariaLabel]="t('permissionOf', { name })"
                      [clearable]="false"
                      [items]="permissions"
                      [searchable]="false"
                      [value]="entry.permission"
                      (selectedItems)="onPermission(entry, $event)"
                    >
                      <ng-template let-permission vxSelectLabel>
                        {{ a('permission.' + permission) }}
                      </ng-template>
                      <ng-template let-permission vxSelectOption>
                        {{ a('permission.' + permission) }}
                      </ng-template>
                    </vx-select>
                    <button
                      data-remove
                      size="icon-s"
                      type="button"
                      variant="none"
                      vx-button
                      [attr.aria-label]="t('remove', { name })"
                      (click)="onRemove(entry)"
                    >
                      <vx-icon size="s">close</vx-icon>
                    </button>
                  </li>
                } @empty {
                  <li class="text-muted-foreground text-sm">
                    {{ t('notShared') }}
                  </li>
                }
              </ul>
            </section>
          } @else {
            <div *vxSkeleton="true; height: '240px'"></div>
          }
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
            id="share-save"
            type="button"
            vx-button
            [disabled]="mutation.isPending() || !changed()"
            [loading]="mutation.isPending()"
            (click)="onSave()"
          >
            <vx-icon>save</vx-icon>
            {{ t('save') }}
          </button>
        </div>
      </ng-container>
    </ng-container>
  `,
  providers: [provideAccessI18nScope()],
})
export class ShareDialog {
  private readonly dialogRef = inject<DialogRef<AccessDto>>(DialogRef);
  private readonly injector = inject(Injector);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly queryClient = inject(QueryClient);
  protected readonly data = inject<ShareDialogData>(DIALOG_DATA);

  protected readonly permissions = PERMISSIONS as Permission[];

  protected readonly query = injectQuery(() => ({
    queryKey: this.data.adapter.queryKey,
    queryFn: () => lastValueFrom(this.data.adapter.read()),
    // the dialog must not start with an outdated access
    gcTime: 0,
  }));
  /** The current person, whom the search for principals leaves out. */
  protected readonly me = injectCurrentPrincipal();

  /** Starts with the loaded access; a newer access keeps the changes. */
  protected readonly draft = linkedSignal<
    AccessDto | undefined,
    ShareDraft | null
  >({
    source: () => this.query.data(),
    computation: (access, previous) => {
      const draft = previous?.value ?? null;
      if (!access) {
        return draft;
      }
      return previous?.source && draft
        ? rebase(previous.source, access, draft)
        : toDraft(access);
    },
  });
  protected readonly choosingOwner = signal(false);
  private readonly newOwner = computed(() => {
    const access = this.query.data();
    const draft = this.draft();
    return access && draft && ownerChanged(access, draft) ? draft.owner : null;
  });
  protected readonly transferring = computed(
    () => this.choosingOwner() || !!this.newOwner()
  );
  /**
   * Who can still manage the entity after the transfer: a person as the
   * previous owner, or the current person if it was an organization. Warns if
   * the current person changed their own entry, because this change wins.
   */
  protected readonly transferHint = computed(() => {
    const access = this.query.data();
    const draft = this.draft();
    const newOwner = this.newOwner();
    if (!access?.owner || !draft || !newOwner) {
      return null;
    }
    const me = this.me();
    const byOrganization = access.owner.type === 'ORGANIZATION';
    const principal = byOrganization ? me : access.owner;
    if (!principal || isSamePrincipal(principal, newOwner)) {
      return null;
    }
    if (keepsManage(access, draft, principal)) {
      return { key: byOrganization ? 'youManage' : 'previousOwner', principal };
    }
    return isSamePrincipal(principal, me)
      ? { key: 'ownEntryChanged', principal }
      : null;
  });
  protected readonly changed = computed(() => {
    const access = this.query.data();
    const draft = this.draft();
    return (
      !!access && !!draft && (!!this.newOwner() || !!toUpdate(access, draft))
    );
  });
  /** The entries as they will be saved. */
  protected readonly entries = computed(() => {
    const access = this.query.data();
    const draft = this.draft();
    return access && draft ? remainingEntries(access, draft) : [];
  });
  protected readonly withAccess = computed(() => {
    const draft = this.draft();
    return [
      ...(draft?.owner ? [draft.owner] : []),
      ...this.entries().map(entry => entry.principal),
    ];
  });

  protected readonly mutation = injectMutation(() => ({
    mutationFn: ({ access, draft }: { access: AccessDto; draft: ShareDraft }) =>
      this.save(access, draft),
    onSuccess: (access: AccessDto) => this.dialogRef.close(access),
  }));

  constructor() {
    // the button lost the focus while it was disabled for saving
    afterRenderEffect(() => {
      if (this.mutation.isError()) {
        this.find('#share-save')?.focus();
      }
    });
  }

  protected nameOf(
    principal: PrincipalDto,
    translate: (key: string) => string
  ): string {
    return (
      principal.name ??
      translate(
        principal.type === 'ORGANIZATION'
          ? 'unknownOrganization'
          : 'unknownPerson'
      )
    );
  }

  protected onChangeOwner() {
    this.choosingOwner.set(true);
    this.focusNext(() => this.find('#share-owner'));
  }

  protected onOwner(owner: PrincipalDto) {
    this.change({ owner });
    this.choosingOwner.set(false);
    this.focusNext(() => this.find('#share-owner-action'));
  }

  protected onKeepOwner() {
    this.change({ owner: this.query.data()?.owner ?? null });
    this.choosingOwner.set(false);
    this.focusNext(() => this.find('#share-owner-action'));
  }

  protected onVisibility(visibility: Visibility) {
    this.change({ visibility });
  }

  protected onAdd(principal: PrincipalDto) {
    this.onPermissionOf(principal, 'READ');
  }

  protected onPermission(entry: AclEntryDto, permission: unknown) {
    this.onPermissionOf(entry.principal, permission as Permission);
  }

  protected onRemove(entry: AclEntryDto) {
    const index = this.entries().indexOf(entry);
    this.change({
      entries: this.draft()?.entries.filter(
        other => !isSamePrincipal(other.principal, entry.principal)
      ),
    });
    this.focusNext(() => {
      const buttons =
        this.element.nativeElement.querySelectorAll<HTMLElement>(
          '[data-remove]'
        );
      return (
        buttons[Math.min(index, buttons.length - 1)] ?? this.find('#share-add')
      );
    });
  }

  protected onSave() {
    const access = this.query.data();
    const draft = this.draft();
    if (access && draft) {
      this.mutation.mutate({ access, draft });
    }
  }

  protected onCancel() {
    this.dialogRef.close();
  }

  /** Focuses another element once the focused one is gone. */
  private focusNext(target: () => HTMLElement | null) {
    afterNextRender(() => target()?.focus(), { injector: this.injector });
  }

  private find(selector: string): HTMLElement | null {
    return this.element.nativeElement.querySelector<HTMLElement>(selector);
  }

  private onPermissionOf(principal: PrincipalDto, permission: Permission) {
    this.change({
      entries: withEntry(this.draft()?.entries ?? [], principal, permission),
    });
  }

  private change(change: Partial<ShareDraft>) {
    this.draft.update(draft => draft && { ...draft, ...change });
  }

  /**
   * Transfers the ownership first, while the user can surely still manage the
   * entity, then saves visibility and entries.
   */
  private async save(access: AccessDto, draft: ShareDraft): Promise<AccessDto> {
    const { adapter } = this.data;
    let saved = access;
    let changes: ShareDraft = {
      ...draft,
      entries: remainingEntries(access, draft),
    };
    if (draft.owner && ownerChanged(access, draft)) {
      saved = await lastValueFrom(
        adapter.transferOwnership({
          ownerType: draft.owner.type,
          ownerId: draft.owner.id,
        })
      );
      // the backend decides who gets an entry for the transfer
      changes = rebase(access, saved, changes);
      // saving again after an error must not transfer again
      this.queryClient.setQueryData(adapter.queryKey, saved);
      this.draft.set(changes);
    }
    const update = toUpdate(saved, changes);
    return update ? lastValueFrom(adapter.update(update)) : saved;
  }
}
