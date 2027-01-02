import {
  booleanAttribute,
  Component,
  input,
  output,
  viewChild,
} from '@angular/core';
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
        <!-- the text of the description, without the padding of the editor -->
        <vp-interactive-editor
          class="block [&_.ql-container]:[font-family:inherit] [&_vp-editor-view_.ql-editor]:p-0 [&_vp-editor-view_.ql-editor]:text-base"
          [content]="issue().description || ''"
          [readonly]="readonly()"
          (edited)="updateDescription.emit($event)"
        />
      </vx-card-content>
    </vx-card>
  `,
})
export class IssueDescription {
  readonly issue = input.required<IssueDto>();

  readonly readonly = input(false, { transform: booleanAttribute });

  readonly updateDescription = output<string>();

  private readonly editor = viewChild(VpInteractiveEditor);

  hasUnsavedText(): boolean {
    return this.editor()?.hasUnsavedText() ?? false;
  }

  /** Moves the focus into the text while it is edited. */
  focusEditor() {
    this.editor()?.focus();
  }
}
