import {
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { Input } from '@vuestra/components/input';
import { NotificationBox } from '@vuestra/components/notification';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CreateWorkflowDto, WorkflowDto } from '@vuestra/projects/api';
import {
  initializeModel,
  NgDiagramComponent,
  NgDiagramConfig,
  NgDiagramModelService,
  NgDiagramNodeTemplateMap,
  Node,
  provideNgDiagram,
} from 'ng-diagram';
import { findRoots, rankNodes, WorkflowGraphEdge } from './workflow-layout';
import {
  WorkflowEndNode,
  WorkflowStartNode,
  WorkflowStateNode,
  WorkflowStateNodeData,
} from './workflow-ui';

@Component({
  selector: 'create-project-workflow',
  imports: [
    FormField,
    TranslocoDirective,
    Button,
    NgDiagramComponent,
    Input,
    NotificationBox,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <div class="mb-2 flex justify-end gap-2">
        <ng-content />

        <input
          class="w-64"
          type="text"
          vxInput
          [formField]="detailsForm.name"
          [placeholder]="t('workflow-name')"
        />

        <button variant="outline" vxButton (click)="onAddState()">
          {{ t('add-state') }}
        </button>
        <button
          vxButton
          [disabled]="
            pending() || detailsForm().invalid() || !stateNamesValid()
          "
          (click)="onSave()"
        >
          {{ saveLabel() }}
        </button>
      </div>

      @if (!stateNamesValid()) {
        <vx-notification-box class="mb-2" type="error">
          {{ t('state-names-invalid') }}
        </vx-notification-box>
      }

      <!-- ng-diagram fills its box and replaces its own classes -->
      <div
        class="relative min-h-96 flex-1 overflow-hidden rounded-lg border [&>ng-diagram]:absolute [&>ng-diagram]:inset-0"
      >
        <ng-diagram
          [config]="config"
          [model]="model"
          [nodeTemplateMap]="nodeTemplates"
        />
      </div>
    </ng-container>
  `,
  providers: [provideNgDiagram()],
  host: {
    class: 'flex flex-col h-full',
  },
})
export class CreateProjectWorkflow {
  readonly workflow = input<WorkflowDto>();
  readonly saveLabel = input.required<string>();
  readonly pending = input(false);

  readonly create = output<CreateWorkflowDto>();

  private readonly modelService = inject(NgDiagramModelService);

  protected readonly details = signal({ name: '' });
  protected readonly detailsForm = form(this.details, schemaPath => {
    required(schemaPath.name);
  });

  /** State names by node id. */
  private readonly stateNames = computed(
    () =>
      new Map(
        this.modelService
          .nodes()
          .filter(
            (node): node is Node<WorkflowStateNodeData> => node.type === 'state'
          )
          .map(node => [node.id, node.data.label.trim()])
      )
  );

  protected readonly stateNamesValid = computed(() => {
    const names = [...this.stateNames().values()];
    return names.every(Boolean) && new Set(names).size === names.length;
  });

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
              data: { label: 'Backlog', category: 'TODO' },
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
    const stateNames = this.stateNames();
    const nodes = this.modelService.nodes();
    const edges = this.modelService.edges();
    const name = (id: string) => stateNames.get(id) ?? '';

    const stateNodes = nodes.filter(node => stateNames.has(node.id));
    const stateIds = stateNodes.map(node => node.id);
    // edges from the start or to the end node aren't transitions
    const transitions: WorkflowGraphEdge[] = edges
      .filter(
        edge => stateNames.has(edge.source) && stateNames.has(edge.target)
      )
      .map(edge => ({ from: edge.source, to: edge.target }));

    const startIds = new Set(
      nodes.filter(node => node.type === 'start').map(node => node.id)
    );
    const startTargets = edges
      .filter(edge => startIds.has(edge.source) && stateNames.has(edge.target))
      .map(edge => edge.target);
    const ranks = rankNodes(
      stateIds,
      transitions,
      startTargets.length > 0 ? startTargets : findRoots(stateIds, transitions)
    );
    // default column order: distance from the start node, then left to right
    const orderedStates = [...stateNodes].sort(
      (a, b) =>
        (ranks.get(a.id) ?? 0) - (ranks.get(b.id) ?? 0) ||
        a.position.x - b.position.x ||
        a.position.y - b.position.y
    );

    const workflow: CreateWorkflowDto = {
      name: this.details().name.trim(),
      standard: false,
      states: orderedStates.map((node, position) => ({
        name: name(node.id),
        position,
        category: (node as Node<WorkflowStateNodeData>).data.category,
      })),
      // the backend links transitions to states by name
      transitions: transitions.map(({ from, to }) => ({
        name: `${name(from)} → ${name(to)}`,
        fromStateName: name(from),
        toStateName: name(to),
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
        data: { label: 'New Node', category: 'TODO' },
      },
    ]);
  }
}
