import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { Input } from '@eam-js/components/input';
import {
  NgDiagramModelService,
  NgDiagramNodeTemplate,
  NgDiagramPortComponent,
  Node,
} from 'ng-diagram';

export interface WorkflowStateNodeData {
  label: string;
}

@Component({
  selector: 'workflow-start-node',
  imports: [NgDiagramPortComponent],
  template: `
    <svg height="46" width="46">
      <circle
        class="stroke-primary fill-transparent stroke-2"
        cx="23"
        cy="23"
        r="18"
      />
    </svg>

    <ng-diagram-port id="port-right" side="right" type="source" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowStartNode implements NgDiagramNodeTemplate {
  readonly node = input.required<Node>();
}

@Component({
  selector: 'workflow-state-node',
  imports: [CardImports, Input, NgDiagramPortComponent],
  template: `
    <eamx-card class="w-62.5">
      <eamx-card-content>
        <input
          eamxInput
          type="text"
          [value]="node().data.label"
          (input)="onLabelChange($event)"
        />
      </eamx-card-content>
    </eamx-card>

    <ng-diagram-port id="port-left" side="left" type="target" />
    <ng-diagram-port id="port-right" side="right" type="source" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowStateNode implements NgDiagramNodeTemplate<WorkflowStateNodeData> {
  readonly node = input.required<Node<WorkflowStateNodeData>>();

  private readonly modelService = inject(NgDiagramModelService);

  protected onLabelChange(event: Event) {
    const node = this.node();
    this.modelService.updateNodeData<WorkflowStateNodeData>(node.id, {
      ...node.data,
      label: (event.target as HTMLInputElement).value,
    });
  }
}

@Component({
  selector: 'workflow-state-view-node',
  imports: [CardImports, NgDiagramPortComponent],
  template: `
    <eamx-card class="w-62.5">
      <eamx-card-content>{{ node().data.label }}</eamx-card-content>
    </eamx-card>

    <ng-diagram-port id="port-left" side="left" type="target" />
    <ng-diagram-port id="port-right" side="right" type="source" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowStateViewNode implements NgDiagramNodeTemplate<WorkflowStateNodeData> {
  readonly node = input.required<Node<WorkflowStateNodeData>>();
}

@Component({
  selector: 'workflow-end-node',
  imports: [NgDiagramPortComponent],
  template: `
    <svg height="46" width="46">
      <circle
        class="stroke-primary fill-transparent stroke-4"
        cx="23"
        cy="23"
        r="18"
      />
    </svg>

    <ng-diagram-port id="port-left" side="left" type="target" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowEndNode implements NgDiagramNodeTemplate {
  readonly node = input.required<Node>();
}
