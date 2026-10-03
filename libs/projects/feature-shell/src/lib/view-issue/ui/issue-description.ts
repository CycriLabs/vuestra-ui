import { Component, input, output } from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { InteractiveEditor } from '@eam-js/components/text-editor';
import { IssueDto } from '@eam-js/projects/api';

@Component({
  selector: 'issue-description',
  imports: [CardImports, InteractiveEditor],
  template: `
    <eamx-card>
      <eamx-card-header>
        <eamx-card-title>{{ issue().title }}</eamx-card-title>
      </eamx-card-header>

      <eamx-card-content>
        <eamx-interactive-editor
          [content]="issue().description || ''"
          (edited)="updateDescription.emit($event)"
        />
      </eamx-card-content>
    </eamx-card>
  `,
})
export class IssueDescription {
  readonly issue = input.required<IssueDto>();

  readonly updateDescription = output<string>();
}
