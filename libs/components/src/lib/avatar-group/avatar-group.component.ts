import { NgClass, NgStyle } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'eamx-avatar-group',
  imports: [NgClass, NgStyle],
  template: `
    <div [ngClass]="['avatar-group', styleClass()]" [ngStyle]="style()">
      <ng-content />
    </div>
  `,
  styles: [
    `
      .p-avatar-group {
        display: flex;
        align-items: center;

        .eamx-avatar + .eamx-avatar {
          margin-left: -1rem;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupComponent {
  readonly styleClass = input('');
  readonly style = input<{ [klass: string]: unknown } | null | undefined>({});
}
