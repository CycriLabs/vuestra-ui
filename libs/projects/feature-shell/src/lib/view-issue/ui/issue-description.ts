import { Component, input, output } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { VpInteractiveEditor } from '@vuestra/pro/text-editor';
import { IssueDto } from '@vuestra/projects/api';

@Component({
  selector: 'issue-description',
  imports: [TranslocoDirective, CardImports, VpInteractiveEditor],
  template: `
    <vx-card *transloco="let t; prefix: 'projects.secViewIssue'">
      <vx-card-header>
        <vx-card-title>{{ t('description') }}</vx-card-title>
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
