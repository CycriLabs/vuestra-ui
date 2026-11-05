import { Component, signal } from '@angular/core';
import {
  VpBoard,
  VpBoardCardDef,
  BoardCell,
  BoardColumn,
  BoardMove,
  BoardSwimlane,
} from '@vuestra/pro/board';
import { Tag } from '@vuestra/components/tag';
import { DemoComponents } from '../../../../components/demo-components';

interface Task {
  id: string;
  title: string;
  state: string;
  team: string;
}

const TASKS: Task[] = [
  {
    id: 'T-1',
    title: 'Draft the onboarding guide',
    state: 'todo',
    team: 'docs',
  },
  { id: 'T-2', title: 'Add a login page', state: 'todo', team: 'web' },
  { id: 'T-3', title: 'Fix the date picker', state: 'doing', team: 'web' },
  { id: 'T-4', title: 'Review the API docs', state: 'doing', team: 'docs' },
  { id: 'T-5', title: 'Cache the settings', state: 'doing', team: 'web' },
  { id: 'T-6', title: 'Release 1.2', state: 'review', team: 'web' },
  { id: 'T-7', title: 'Set up the board', state: 'done', team: 'docs' },
];

@Component({
  imports: [VpBoard, VpBoardCardDef, DemoComponents, Tag],
  template: `
    <demo-container>
      <demo-title>Board Component</demo-title>
      <demo-description>
        The <code>vp-board</code> component shows items as cards in columns,
        e.g. a Kanban board. Cards are moved between and within columns by drag
        &amp; drop; the board emits each move and doesn't know what the items
        are.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="1000">
        <vp-board
          [canDrop]="canDrop"
          [columnOf]="stateOf"
          [columns]="columns"
          [items]="tasks()"
          (moved)="move($event)"
        >
          <ng-template let-task vpBoardCard>
            <div class="bg-card rounded-lg border p-3 text-sm shadow-xs">
              <div class="text-muted-foreground text-xs">{{ task.id }}</div>
              {{ task.title }}
            </div>
          </ng-template>
        </vp-board>
        <p class="text-muted-foreground mt-4 text-sm">
          Cards can't skip the review: they only move one column forward or
          back. The <em>Doing</em> column has a WIP limit of 2.
        </p>
      </demo-section>

      <demo-section id="swimlanes" title="Swimlanes" [width]="1000">
        <vp-board
          [columnOf]="stateOf"
          [columns]="columns"
          [items]="tasks()"
          [swimlaneOf]="teamOf"
          [swimlanes]="swimlanes"
          [(collapsedSwimlanes)]="collapsed"
          (moved)="move($event)"
        >
          <ng-template let-task vpBoardCard>
            <div
              class="bg-card flex flex-col items-start gap-1 rounded-lg border p-3 text-sm shadow-xs"
            >
              {{ task.title }}
              <vx-tag variant="info">{{ task.team }}</vx-tag>
            </div>
          </ng-template>
        </vp-board>
        <p class="text-muted-foreground mt-4 text-sm">
          Collapsed: {{ collapsed().join(', ') || 'none' }}
        </p>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>columns</code>: BoardColumn[] - Columns with <code>id</code>,
            <code>title</code>, an optional CSS <code>color</code> and an
            optional <code>wipLimit</code>; a column with more cards than its
            limit is marked as a warning
          </li>
          <li><code>items</code>: T[] - Items shown as cards</li>
          <li>
            <code>columnOf</code>: (item) =&gt; string - Id of an item's column;
            items in no column aren't shown
          </li>
          <li>
            <code>swimlanes</code>: BoardSwimlane[] - Optional rows across all
            columns with <code>id</code> and <code>title</code>
          </li>
          <li>
            <code>swimlaneOf</code>: (item) =&gt; string | null - Id of an
            item's swimlane; items in no swimlane aren't shown
          </li>
          <li>
            <code>collapsedSwimlanes</code>: string[] - Ids of the collapsed
            swimlanes; two-way bindable
          </li>
          <li>
            <code>canDrop</code>: (item, to, from) =&gt; boolean - Whether an
            item may be dropped into another cell; disallowed cells are marked
            while dragging
          </li>
          <li>
            <code>swimlaneChange</code>: boolean - Allows moving cards into
            another swimlane
          </li>
          <li>
            <code>trackBy</code>: (item) =&gt; unknown - Identity of an item;
            the item itself by default
          </li>
          <li><code>disabled</code>: boolean - Disables drag &amp; drop</li>
          <li>
            <code>moved</code>: output BoardMove - A card was dropped, with the
            <code>item</code>, the <code>from</code> and <code>to</code> cells
            (<code>columnId</code>, <code>swimlaneId</code>) and its new
            <code>index</code> in the target cell. The board shows the move
            right away; set <code>items</code> to a new array to persist it, or
            call <code>revert()</code> of the event to move the card back, e.g.
            when saving the move fails.
          </li>
          <li>
            <code>ng-template[vpBoardCard]</code> - Template of a card; the item
            is its implicit context
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class BoardDocs {
  protected readonly columns: BoardColumn[] = [
    { id: 'todo', title: 'To do', color: '#94a3b8' },
    { id: 'doing', title: 'Doing', color: '#3b82f6', wipLimit: 2 },
    { id: 'review', title: 'Review', color: '#f59e0b' },
    { id: 'done', title: 'Done', color: '#22c55e' },
  ];
  protected readonly swimlanes: BoardSwimlane[] = [
    { id: 'web', title: 'Web' },
    { id: 'docs', title: 'Documentation' },
  ];
  protected readonly tasks = signal(TASKS);
  protected readonly collapsed = signal<readonly string[]>([]);

  protected readonly stateOf = (task: Task) => task.state;
  protected readonly teamOf = (task: Task) => task.team;
  protected readonly canDrop = (_task: Task, to: BoardCell, from: BoardCell) =>
    Math.abs(this.position(to) - this.position(from)) <= 1;

  protected move({ item, to, index }: BoardMove<Task>) {
    const moved = {
      ...item,
      state: to.columnId,
      team: to.swimlaneId ?? item.team,
    };
    const rest = this.tasks().filter(task => task.id !== item.id);
    const inCell = (task: Task) =>
      task.state === moved.state &&
      (to.swimlaneId === null || task.team === moved.team);
    const next = rest.filter(inCell)[index];
    rest.splice(next ? rest.indexOf(next) : rest.length, 0, moved);
    this.tasks.set(rest);
  }

  private position(cell: BoardCell) {
    return this.columns.findIndex(column => column.id === cell.columnId);
  }
}
