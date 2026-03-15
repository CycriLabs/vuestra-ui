import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { WorkflowDto } from '@eam-js/projects/api';
import {
  NgDiagramComponent,
  NgDiagramConfig,
  initializeModel,
  provideNgDiagram,
} from 'ng-diagram';

@Component({
  selector: 'project-workflow',
  imports: [NgDiagramComponent],
  template: ` <ng-diagram [config]="config" [model]="model" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNgDiagram()],
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectWorkflow {
  readonly workflow = input.required<WorkflowDto>();

  protected readonly config: NgDiagramConfig = {
    hideWatermark: true,
    nodeRotation: { defaultRotatable: false },
    resize: { defaultResizable: false },
  };

  protected readonly model = initializeModel({
    nodes: [
      {
        id: '1',
        position: { x: 100, y: 150 },
        data: { label: 'Node 1' },
      },
      { id: '2', position: { x: 400, y: 150 }, data: { label: 'Node 2' } },
    ],
    edges: [
      {
        id: '1',
        source: '1',
        sourcePort: 'port-right',
        targetPort: 'port-left',
        target: '2',
        data: {},
      },
    ],
  });
}
