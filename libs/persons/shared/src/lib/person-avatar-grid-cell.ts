import { ChangeDetectionStrategy, Component } from '@angular/core';
import {
  ICellRendererAngularComp,
  ICellRendererParams,
} from '@eam-js/components/data-grid';
import { PersonAvatarLazy } from './person-avatar-lazy';

@Component({
  selector: 'person-avatar-grid-cell',
  imports: [PersonAvatarLazy],
  template: `
    @if (personId) {
      <person-avatar-lazy class="cursor-pointer" [personId]="personId" />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-inline-block' },
})
export class PersonAvatarGridCell implements ICellRendererAngularComp {
  private _personId = '';

  agInit(params: ICellRendererParams): void {
    if (params.value) {
      this._personId = params.value;
    }
  }

  refresh(): boolean {
    return false;
  }

  get personId(): string {
    return this._personId;
  }
}
