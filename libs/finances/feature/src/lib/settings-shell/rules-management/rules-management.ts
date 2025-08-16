import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  template: `works`,
  selector: 'rules-management',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RulesManagement {}
