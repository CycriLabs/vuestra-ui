import { Component, computed, inject, input } from '@angular/core';
import { CardImports } from '@vuestra/components/card';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { translate, TranslocoDirective } from '@vuestra/core/i18n';
import {
  WorkflowStateCategory,
  WorkflowStateCategoryMapping,
} from '@vuestra/projects/api';
import { WorkflowStateLabel } from '@vuestra/projects/ui';
import {
  NgDiagramModelService,
  NgDiagramNodeTemplate,
  NgDiagramPortComponent,
  Node,
} from 'ng-diagram';

export interface WorkflowStateNodeData {
  label: string;
  category: WorkflowStateCategory;
  /** Whether new issues start in the state; shown in the diagram. */
  initial?: boolean;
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
})
export class WorkflowStartNode implements NgDiagramNodeTemplate {
  readonly node = input.required<Node>();
}

@Component({
  selector: 'workflow-state-node',
  imports: [
    TranslocoDirective,
    CardImports,
    Input,
    NgDiagramPortComponent,
    Select,
  ],
  template: `
    <vx-card
      *transloco="let t; prefix: 'projects.secViewProject'"
      class="w-62.5"
    >
      <vx-card-content class="flex flex-col gap-2">
        <input
          type="text"
          vxInput
          [attr.aria-label]="t('state-name')"
          [value]="node().data.label"
          (input)="onLabelChange($event)"
        />
        <vx-select
          bindLabel="label"
          bindValue="value"
          [ariaLabel]="t('state-category')"
          [clearable]="false"
          [items]="categories"
          [searchable]="false"
          [value]="node().data.category"
          (valueChange)="onCategoryChange($event)"
        />
      </vx-card-content>
    </vx-card>

    <ng-diagram-port id="port-left" side="left" type="target" />
    <ng-diagram-port id="port-right" side="right" type="source" />
  `,
})
export class WorkflowStateNode implements NgDiagramNodeTemplate<WorkflowStateNodeData> {
  readonly node = input.required<Node<WorkflowStateNodeData>>();

  private readonly modelService = inject(NgDiagramModelService);

  protected readonly categories = Object.entries(
    WorkflowStateCategoryMapping
  ).map(([value, label]) => ({ value, label: translate(label) }));

  protected onCategoryChange(category: unknown) {
    const node = this.node();
    this.modelService.updateNodeData<WorkflowStateNodeData>(node.id, {
      ...node.data,
      category: category as WorkflowStateCategory,
    });
  }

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
  imports: [TranslocoDirective, NgDiagramPortComponent, WorkflowStateLabel],
  template: `
    <div
      *transloco="let t"
      class="bg-card text-card-foreground flex w-62.5 flex-col gap-0.5 rounded-[10px] border px-3 py-2 text-sm shadow-(--card-shadow)"
    >
      <workflow-state-label
        class="font-medium"
        [state]="{ name: node().data.label, category: node().data.category }"
      />
      <span class="text-muted-foreground ps-4 text-xs">
        @if (node().data.initial) {
          {{ t('projects.secViewWorkflow.start') }} ·
        }
        {{ t(categoryLabel()) }}
      </span>
    </div>

    <ng-diagram-port id="port-left" side="left" type="target" />
    <ng-diagram-port id="port-right" side="right" type="source" />
  `,
})
export class WorkflowStateViewNode implements NgDiagramNodeTemplate<WorkflowStateNodeData> {
  readonly node = input.required<Node<WorkflowStateNodeData>>();

  protected readonly categoryLabel = computed(
    () => WorkflowStateCategoryMapping[this.node().data.category]
  );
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
})
export class WorkflowEndNode implements NgDiagramNodeTemplate {
  readonly node = input.required<Node>();
}
