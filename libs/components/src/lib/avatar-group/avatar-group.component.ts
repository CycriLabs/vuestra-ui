import { NgClass, NgStyle } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-avatar-group',
  imports: [NgClass, NgStyle],
  template: `
    <div [ngClass]="['eamx-avatar-group', styleClass()]" [ngStyle]="style()">
      <ng-content />
    </div>
  `,
  styles: [
    `
      .eamx-avatar-group {
        display: flex;
        align-items: center;

        .eamx-avatar {
          border-radius: 50%;
          border: 1px solid var(--mat-sys-inverse-primary);
        }

        .eamx-avatar + .eamx-avatar {
          margin-left: -0.5rem;
        }
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupComponent {
  readonly styleClass = input('');
  readonly style = input<{ [klass: string]: unknown } | null | undefined>({});
}
