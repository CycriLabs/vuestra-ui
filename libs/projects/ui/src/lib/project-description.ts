import { booleanAttribute, Component, input, output } from '@angular/core';
import { VpInteractiveEditor } from '@vuestra/pro/text-editor';

@Component({
  selector: 'project-description',
  imports: [VpInteractiveEditor],
  template: `
    <vp-interactive-editor
      [content]="description()"
      [readonly]="readonly()"
      (edited)="onUpdate($event)"
    />
  `,
})
export class ProjectDescription {
  readonly description = input.required<string>();

  readonly readonly = input(false, { transform: booleanAttribute });

  readonly update = output<string>();

  onUpdate(updatedDescription: string) {
    this.update.emit(updatedDescription);
  }
}
