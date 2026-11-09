import { Component, computed, inject, Injector, input } from '@angular/core';
import { WorkflowDto } from '@vuestra/projects/api';
import {
  initializeModel,
  NgDiagramComponent,
  NgDiagramConfig,
  NgDiagramNodeTemplateMap,
  provideNgDiagram,
} from 'ng-diagram';
import { layoutWorkflow } from './workflow-layout';
import { initialStateId } from './workflow-overview';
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
      class="min-h-0 flex-1"
      [config]="config"
      [model]="model()"
      [nodeTemplateMap]="nodeTemplates"
    />
  `,
  styles: `
    /* a dot grid behind the diagram */
    :host {
      --ngd-diagram-background-color: transparent;
      background-image: radial-gradient(var(--border) 1px, transparent 1px);
      background-size: 16px 16px;
    }
  `,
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

  protected readonly model = computed(() => {
    const layout = layoutWorkflow(this.workflow());
    const initial = initialStateId(this.workflow());
    return initializeModel(
      {
        ...layout,
        nodes: layout.nodes.map(node =>
          node.id === initial
            ? { ...node, data: { ...node.data, initial: true } }
            : node
        ),
      },
      this.injector
    );
  });
}
