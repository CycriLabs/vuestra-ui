import { Component, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Checkbox } from '@vuestra/components/checkbox';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { Label } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WatchlistGroupDto } from '@vuestra/finances/api';

export interface WatchlistEntryGroupsDialogData {
  name: string;
  ticker: string;
  /** All groups in their order. */
  groups: WatchlistGroupDto[];
  /** Ids of the current groups of the entry. */
  groupIds: string[];
}

/**
 * Chooses the groups of a watched security. Closes with the ids of the chosen
 * groups in the order of the groups, or `null` if cancelled.
 */
@Component({
  selector: 'watchlist-entry-groups-dialog',
  imports: [Button, Checkbox, DialogImports, Icon, Label, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-watchlist.groups'">
      <div icon="folder" vx-dialog-title>
        {{ t('assign-title', { ticker: data.ticker }) }}
      </div>

      <div vx-dialog-content>
        <p class="text-muted-foreground mb-3 text-sm">
          {{ t('assign-description', { name: data.name }) }}
        </p>
        <div
          class="flex flex-col gap-2"
          role="group"
          [attr.aria-label]="t('list')"
        >
          @for (group of data.groups; track group.id) {
            <div class="flex items-center gap-2">
              <vx-checkbox
                [checked]="selected().has(group.id)"
                [id]="'watchlist-entry-group-' + group.id"
                (checkedChange)="toggle(group.id, $event)"
              />
              <label vxLabel [for]="'watchlist-entry-group-' + group.id">
                {{ group.name }}
              </label>
            </div>
          }
        </div>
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
        <button type="button" vx-button (click)="save()">
          <vx-icon>save</vx-icon> {{ t('save') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class WatchlistEntryGroupsDialog {
  protected readonly dialogRef = inject<DialogRef<string[] | null>>(DialogRef);
  protected readonly data = inject<WatchlistEntryGroupsDialogData>(DIALOG_DATA);

  protected readonly selected = signal<ReadonlySet<string>>(
    new Set(this.data.groupIds)
  );

  toggle(groupId: string, checked: boolean) {
    this.selected.update(selected => {
      const next = new Set(selected);
      if (checked) {
        next.add(groupId);
      } else {
        next.delete(groupId);
      }
      return next;
    });
  }

  save() {
    this.dialogRef.close(
      this.data.groups
        .map(group => group.id)
        .filter(id => this.selected().has(id))
    );
  }
}
