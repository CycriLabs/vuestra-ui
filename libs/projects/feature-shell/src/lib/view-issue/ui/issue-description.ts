import { Component, input, output } from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { InteractiveEditor } from '@eam-js/components/text-editor';
import { IssueDto } from '@eam-js/projects/api';

@Component({
  selector: 'issue-description',
  imports: [CardImports, InteractiveEditor],
  template: `
    <vx-card>
      <vx-card-header>
        <vx-card-title>{{ issue().title }}</vx-card-title>
      </vx-card-header>

      <vx-card-content>
        <vx-interactive-editor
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
