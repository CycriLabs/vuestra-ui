import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ICellRendererAngularComp, ICellRendererParams } from '../interfaces';

@Component({
  selector: 'eamx-data-grid-link',
  imports: [RouterLink],
  template: `<a [routerLink]="link">{{ value }}</a>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkComponent implements ICellRendererAngularComp {
  value = '';
  link = '';

  agInit(
    params: ICellRendererParams & {
      linkCreator?: (row: unknown) => string;
    }
  ): void {
    this.value = params?.value ?? '';
    this.link =
      params.linkCreator && params.data ? params.linkCreator(params.data) : '';
  }

  refresh(): boolean {
    return false;
  }
}
