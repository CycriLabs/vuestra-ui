import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  template: `works`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RulesManagementComponent {}
