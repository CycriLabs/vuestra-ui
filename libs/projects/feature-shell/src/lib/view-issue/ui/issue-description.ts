import { Component, input, output } from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { VpInteractiveEditor } from '@eam-js/pro/text-editor';
import { IssueDto } from '@eam-js/projects/api';

@Component({
  selector: 'issue-description',
  imports: [CardImports, VpInteractiveEditor],
  template: `
    <vx-card>
      <vx-card-header>
        <vx-card-title>{{ issue().title }}</vx-card-title>
      </vx-card-header>

      <vx-card-content>
        <vp-interactive-editor
          [content]="issue().description || ''"
          (edited)="updateDescription.emit($event)"
        />
      </vx-card-content>
    </vx-card>
  `,
})
export class IssueDescription {
  readonly issue = input.required<IssueDto>();

  readonly updateDescription = output<string>();
}
