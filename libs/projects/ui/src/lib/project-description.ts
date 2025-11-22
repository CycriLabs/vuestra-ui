import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { InteractiveEditor } from '@eam-js/components/text-editor';

@Component({
  selector: 'project-description',
  imports: [InteractiveEditor],
  template: `
    <eamx-interactive-editor
      [content]="description()"
      (edited)="onUpdate($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectDescription {
  readonly description = input.required<string>();

  readonly update = output<string>();

  onUpdate(updatedDescription: string) {
    this.update.emit(updatedDescription);
  }
}
