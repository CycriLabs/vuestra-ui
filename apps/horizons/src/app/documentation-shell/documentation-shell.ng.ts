import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'documentation-shell',
  template: `works`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentationShell {}
