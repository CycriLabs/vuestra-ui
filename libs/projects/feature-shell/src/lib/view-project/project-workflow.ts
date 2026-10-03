import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injector,
  input,
} from '@angular/core';
import { WorkflowDto } from '@eam-js/projects/api';
import {
  initializeModel,
  NgDiagramComponent,
  NgDiagramConfig,
  NgDiagramNodeTemplateMap,
  provideNgDiagram,
} from 'ng-diagram';
import { layoutWorkflow } from './workflow-layout';
import {
  WorkflowEndNode,
  WorkflowStartNode,
  WorkflowStateViewNode,
} from './workflow-ui';

@Component({
  selector: 'project-workflow',
  imports: [NgDiagramComponent],
  template: `
    <ng-diagram
      [config]="config"
      [model]="model()"
      [nodeTemplateMap]="nodeTemplates"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideNgDiagram()],
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectWorkflow {
  /** Re-create the component to show a different workflow, ng-diagram doesn't expect model swaps. */
  readonly workflow = input.required<WorkflowDto>();

  protected readonly nodeTemplates = new NgDiagramNodeTemplateMap([
    ['start', WorkflowStartNode],
    ['state', WorkflowStateViewNode],
    ['end', WorkflowEndNode],
  ]);

  protected readonly config: NgDiagramConfig = {
    hideWatermark: true,
    nodeRotation: { defaultRotatable: false },
    resize: { defaultResizable: false },
  };

  private readonly injector = inject(Injector);

  protected readonly model = computed(() =>
    initializeModel(layoutWorkflow(this.workflow()), this.injector)
  );
}
