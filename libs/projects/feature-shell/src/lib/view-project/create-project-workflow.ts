import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CreateWorkflowDto, WorkflowDto } from '@eam-js/projects/api';
import {
  initializeModel,
  NgDiagramComponent,
  NgDiagramConfig,
  NgDiagramModelService,
  NgDiagramNodeTemplateMap,
  Node,
  provideNgDiagram,
} from 'ng-diagram';
import {
  WorkflowEndNode,
  WorkflowStartNode,
  WorkflowStateNode,
  WorkflowStateNodeData,
} from './workflow-ui';

@Component({
  selector: 'create-project-workflow',
  imports: [Button, NgDiagramComponent, TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <div class="mb-2 flex justify-end gap-2">
        <button vxButton (click)="onSave()">
          {{ t('save') }}
        </button>
        <button vxButton (click)="onAddState()">
          {{ t('add-state') }}
        </button>
      </div>

      <ng-diagram
        [config]="config"
        [model]="model"
        [nodeTemplateMap]="nodeTemplates"
      />
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNgDiagram()],
  host: {
    class: 'flex flex-col h-full',
  },
})
export class CreateProjectWorkflow {
  readonly workflow = input<WorkflowDto>();

  readonly create = output<CreateWorkflowDto>();

  private readonly modelService = inject(NgDiagramModelService);

  protected readonly nodeTemplates = new NgDiagramNodeTemplateMap([
    ['start', WorkflowStartNode],
    ['state', WorkflowStateNode],
    ['end', WorkflowEndNode],
  ]);

  protected readonly config: NgDiagramConfig = {
    hideWatermark: true,
    nodeRotation: { defaultRotatable: false },
    resize: { defaultResizable: false },
  };

  protected readonly model = initializeModel(
    this.workflow()
      ? {}
      : {
          nodes: [
            {
              id: '1',
              type: 'start',
              position: { x: 100, y: 150 },
              data: {},
            },
            {
              id: '2',
              type: 'state',
              position: { x: 200, y: 130 },
              data: { label: 'Backlog' },
            },
            {
              id: '3',
              type: 'end',
              position: { x: 500, y: 150 },
              data: {},
            },
          ],
          edges: [
            {
              id: '1',
              type: '',
              source: '1',
              sourcePort: 'port-right',
              targetPort: 'port-left',
              target: '2',
              targetArrowhead: 'ng-diagram-arrow',
              data: {},
            },
            {
              id: '2',
              source: '2',
              sourcePort: 'port-right',
              targetPort: 'port-left',
              target: '3',
              targetArrowhead: 'ng-diagram-arrow',
              data: {},
            },
          ],
        }
  );

  protected onSave(): void {
    const nodes = this.model.getNodes();
    const edges = this.model.getEdges();

    const workflow: CreateWorkflowDto = {
      name: 'New Workflow',
      standard: false,
      states: nodes
        .filter(
          (node): node is Node<WorkflowStateNodeData> => node.type === 'state'
        )
        .map(node => ({
          name: node.data.label,
          id: node.id,
        })),
      transitions: edges
        .filter(edge => edge.type)
        .map(edge => ({
          name: 'some edge',
          fromStateName: edge.source,
          toStateName: edge.target,
        })),
    };
    this.create.emit(workflow);
  }

  protected onAddState(): void {
    this.modelService.addNodes([
      {
        id: Math.random().toString(),
        position: { x: 200, y: 200 },
        type: 'state',
        data: { label: 'New Node' },
      },
    ]);
  }
}
