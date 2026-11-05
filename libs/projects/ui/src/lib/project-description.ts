import { Component, input, output } from '@angular/core';
import { VpInteractiveEditor } from '@vuestra/pro/text-editor';

@Component({
  selector: 'project-description',
  imports: [VpInteractiveEditor],
  template: `
    <vp-interactive-editor
      [content]="description()"
      (edited)="onUpdate($event)"
    />
  `,
})
export class ProjectDescription {
  readonly description = input.required<string>();

  readonly update = output<string>();

  onUpdate(updatedDescription: string) {
    this.update.emit(updatedDescription);
  }
}
