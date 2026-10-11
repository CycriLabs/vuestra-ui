import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
} from '@angular/core';
import { CardImports } from '@eam-js/components/card';
import { Input } from '@eam-js/components/input';
import {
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
    <vx-card class="w-[250px]">
      <vx-card-content>
        <input type="text" vxInput [(value)]="state" />
      </vx-card-content>
    </vx-card>

    <ng-diagram-port id="port-left" side="left" type="target" />
    <ng-diagram-port id="port-right" side="right" type="source" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowStateNode implements NgDiagramNodeTemplate<WorkflowStateNodeData> {
  readonly node = input.required<Node<WorkflowStateNodeData>>();

  readonly state = linkedSignal(() => this.node().data.label);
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
