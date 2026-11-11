import { CdkDrag, CdkDragDrop, CdkDropList } from '@angular/cdk/drag-drop';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { VpBoard } from './board';
import { VpBoardCardDef } from './board-card-def';
import {
  BoardCell,
  BoardColumn,
  BoardDropPredicate,
  BoardMove,
  BoardSwimlane,
} from './board-models';

interface Task {
  id: string;
  state: string;
  lane: string;
}

const COLUMNS: BoardColumn[] = [
  { id: 'todo', title: 'To do', color: 'rgb(255, 0, 0)' },
  { id: 'doing', title: 'Doing', wipLimit: 1 },
  { id: 'done', title: 'Done' },
];

const TASKS: Task[] = [
  { id: 't1', state: 'todo', lane: 'a' },
  { id: 't2', state: 'todo', lane: 'b' },
  { id: 't3', state: 'doing', lane: 'a' },
  { id: 't4', state: 'unknown', lane: 'a' },
];

@Component({
  imports: [VpBoard, VpBoardCardDef],
  template: `
    <vp-board
      [addLabel]="addLabel()"
      [canAdd]="canAdd"
      [canDrop]="canDrop()"
      [columnOf]="stateOf"
      [columns]="columns()"
      [emptyLabel]="emptyLabel()"
      [items]="items()"
      [swimlaneChange]="swimlaneChange()"
      [swimlaneOf]="laneOf"
      [swimlanes]="swimlanes()"
      [trackBy]="idOf"
      [(collapsedSwimlanes)]="collapsed"
      (add)="added.push($event.id)"
      (moved)="moves.push($event)"
    >
      <ng-template let-task vpBoardCard>
        <span class="card">{{ task.id }}</span>
      </ng-template>
    </vp-board>
  `,
})
class Host {
  readonly columns = signal(COLUMNS);
  readonly items = signal(TASKS);
  readonly swimlanes = signal<BoardSwimlane[]>([]);
  readonly swimlaneChange = signal(false);
  readonly canDrop = signal<BoardDropPredicate<Task>>(() => true);
  readonly emptyLabel = signal<string | undefined>(undefined);
  readonly addLabel = signal<string | undefined>(undefined);
  collapsed: readonly string[] = [];
  readonly moves: BoardMove<Task>[] = [];
  readonly added: string[] = [];

  readonly canAdd = (column: BoardColumn) => column.id !== 'done';

  readonly stateOf = (task: Task) => task.state;
  readonly laneOf = (task: Task) => task.lane;
  readonly idOf = (task: Task) => task.id;
}

describe('VpBoard', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  const el = (): HTMLElement => fixture.nativeElement;
  const text = (element: Element) =>
    element.textContent?.replace(/\s+/g, ' ').trim();
  const headers = () =>
    Array.from(el().querySelectorAll<HTMLElement>('[role="columnheader"]'));
  const cellElements = () =>
    Array.from(el().querySelectorAll<HTMLElement>('[role="list"]'));
  const cards = (cell: HTMLElement) =>
    Array.from(cell.querySelectorAll('.card')).map(card =>
      card.textContent?.trim()
    );
  const dropLists = () =>
    fixture.debugElement
      .queryAll(By.directive(CdkDropList))
      .map(list => list.injector.get<CdkDropList<BoardCell>>(CdkDropList));
  const drags = () =>
    fixture.debugElement
      .queryAll(By.directive(CdkDrag))
      .map(drag => drag.injector.get<CdkDrag<Task>>(CdkDrag));

  function drop(
    from: CdkDropList<BoardCell>,
    to: CdkDropList<BoardCell>,
    previousIndex: number,
    currentIndex: number
  ) {
    const item = from.getSortedItems()[previousIndex];
    to.dropped.emit({
      previousContainer: from,
      container: to,
      item,
      previousIndex,
      currentIndex,
    } as unknown as CdkDragDrop<BoardCell, BoardCell, Task>);
  }

  it('should render a header and a cell per column', () => {
    expect(headers().map(text)).toEqual(['To do 2', 'Doing 1 / 1', 'Done 0']);
    expect(cellElements().map(cards)).toEqual([['t1', 't2'], ['t3'], []]);
  });

  it('should show the column color as a dot', () => {
    const dot = headers()[0].querySelector<HTMLElement>('.vp-board-dot');

    expect(dot?.style.backgroundColor).toBe('rgb(255, 0, 0)');
  });

  it('should show the empty label in cells without cards', async () => {
    host.emptyLabel.set('No issues');
    await fixture.whenStable();

    const empty = Array.from(el().querySelectorAll('.vp-board-empty'));
    expect(empty.map(element => text(element))).toEqual(['No issues']);
  });

  it('should emit add for the columns allowing it', async () => {
    expect(el().querySelector('[role="columnheader"] button')).toBeNull();

    host.addLabel.set('Add issue');
    await fixture.whenStable();
    const buttons = Array.from(
      el().querySelectorAll<HTMLButtonElement>('[role="columnheader"] button')
    );
    buttons[1].click();

    expect(buttons.map(button => button.getAttribute('aria-label'))).toEqual([
      'Add issue, To do',
      'Add issue, Doing',
    ]);
    expect(host.added).toEqual(['doing']);
  });

  it('should mark a column exceeding its WIP limit', async () => {
    const doing = () => headers()[1].firstElementChild as HTMLElement;
    expect(doing().classList).not.toContain('vp-board-over-limit');

    host.items.set([...TASKS, { id: 't5', state: 'doing', lane: 'a' }]);
    await fixture.whenStable();

    expect(doing().classList).toContain('vp-board-over-limit');
    expect(doing().classList).not.toContain('bg-muted');
    expect(cellElements()[1].classList).toContain('vp-board-over-limit');
  });

  it('should move a card between columns and emit moved', async () => {
    const [todo, doing] = dropLists();

    drop(todo, doing, 0, 1);
    await fixture.whenStable();

    expect(cellElements().map(cards)).toEqual([['t2'], ['t3', 't1'], []]);
    expect(text(headers()[1])).toBe('Doing 2 / 1');
    expect(host.moves).toEqual([
      {
        item: TASKS[0],
        from: { columnId: 'todo', swimlaneId: null },
        to: { columnId: 'doing', swimlaneId: null },
        index: 1,
        previousIndex: 0,
        revert: expect.any(Function),
      },
    ]);
  });

  it('should reorder cards within a column', async () => {
    const [todo] = dropLists();

    drop(todo, todo, 0, 1);
    await fixture.whenStable();

    expect(cards(cellElements()[0])).toEqual(['t2', 't1']);
    expect(host.moves[0].to).toEqual({ columnId: 'todo', swimlaneId: null });
    expect(host.moves[0].index).toBe(1);
  });

  it('should not emit when a card is dropped where it was', () => {
    const [todo] = dropLists();

    drop(todo, todo, 0, 0);

    expect(host.moves).toEqual([]);
  });

  it('should reset local moves when the items change', async () => {
    const [todo, doing] = dropLists();
    drop(todo, doing, 0, 0);
    await fixture.whenStable();

    host.items.set([...TASKS]);
    await fixture.whenStable();

    expect(cellElements().map(cards)).toEqual([['t1', 't2'], ['t3'], []]);
  });

  it('should revert a rejected move without new items', async () => {
    const [todo, doing] = dropLists();
    drop(todo, doing, 0, 1);
    await fixture.whenStable();

    host.items.set(host.items());
    host.moves[0].revert();
    await fixture.whenStable();

    expect(cellElements().map(cards)).toEqual([['t1', 't2'], ['t3'], []]);
    expect(text(headers()[1])).toBe('Doing 1 / 1');
  });

  it('should only revert its own move', async () => {
    const [todo, doing, done] = dropLists();
    drop(todo, doing, 0, 0);
    await fixture.whenStable();
    drop(doing, done, 1, 0);
    await fixture.whenStable();

    host.moves[0].revert();
    await fixture.whenStable();

    expect(cellElements().map(cards)).toEqual([['t1', 't2'], [], ['t3']]);
  });

  it('should only accept drops allowed by canDrop', async () => {
    host.canDrop.set((_task, to) => to.columnId !== 'done');
    await fixture.whenStable();
    const [todo, doing, done] = dropLists();
    const t1 = drags()[0];

    t1.started.emit({ source: t1, event: new MouseEvent('mousedown') });

    expect(todo.enterPredicate(t1, todo)).toBe(true);
    expect(doing.enterPredicate(t1, doing)).toBe(true);
    expect(done.enterPredicate(t1, done)).toBe(false);
  });

  it('should mark disallowed columns while dragging', async () => {
    host.canDrop.set((_task, to) => to.columnId !== 'done');
    await fixture.whenStable();
    const t1 = drags()[0];

    t1.started.emit({ source: t1, event: new MouseEvent('mousedown') });
    await fixture.whenStable();

    expect(
      cellElements().map(cell => cell.classList.contains('vp-board-blocked'))
    ).toEqual([false, false, true]);
    expect(headers()[2].classList).toContain('opacity-40');

    t1.ended.emit({
      source: t1,
      distance: { x: 0, y: 0 },
      dropPoint: { x: 0, y: 0 },
      event: new MouseEvent('mouseup'),
    });
    await fixture.whenStable();

    expect(el().querySelector('.vp-board-blocked')).toBeNull();
  });

  describe('with swimlanes', () => {
    const laneToggles = () =>
      Array.from(el().querySelectorAll<HTMLButtonElement>('button'));

    beforeEach(async () => {
      host.swimlanes.set([
        { id: 'a', title: 'Lane A' },
        { id: 'b', title: 'Lane B' },
      ]);
      await fixture.whenStable();
    });

    it('should render a row of cells per swimlane', () => {
      expect(laneToggles().map(text)).toEqual([
        'expand_more Lane A 2',
        'expand_more Lane B 1',
      ]);
      expect(cellElements().map(cards)).toEqual([
        ['t1'],
        ['t3'],
        [],
        ['t2'],
        [],
        [],
      ]);
      expect(cellElements()[3].getAttribute('aria-label')).toBe(
        'Lane B, To do'
      );
    });

    it('should collapse a swimlane', async () => {
      laneToggles()[0].click();
      await fixture.whenStable();

      expect(laneToggles()[0].getAttribute('aria-expanded')).toBe('false');
      expect(host.collapsed).toEqual(['a']);
      expect(cellElements().map(cards)).toEqual([['t2'], [], []]);

      laneToggles()[0].click();
      await fixture.whenStable();

      expect(host.collapsed).toEqual([]);
      expect(cellElements()).toHaveLength(6);
    });

    it('should keep cards in their swimlane by default', async () => {
      const lists = dropLists();
      const t1 = drags()[0];

      t1.started.emit({ source: t1, event: new MouseEvent('mousedown') });
      await fixture.whenStable();

      expect(lists[0].connectedTo).toEqual(lists.slice(0, 3).map(l => l.id));
      expect(lists[4].enterPredicate(t1, lists[4])).toBe(false);
      expect(
        cellElements().map(cell => cell.classList.contains('vp-board-blocked'))
      ).toEqual([false, false, false, true, true, true]);
    });

    it('should move cards across swimlanes if allowed', async () => {
      host.swimlaneChange.set(true);
      await fixture.whenStable();
      const lists = dropLists();
      const t1 = drags()[0];

      t1.started.emit({ source: t1, event: new MouseEvent('mousedown') });

      expect(lists[0].connectedTo).toHaveLength(6);
      expect(lists[4].enterPredicate(t1, lists[4])).toBe(true);

      drop(lists[0], lists[4], 0, 0);
      await fixture.whenStable();

      expect(host.moves[0].to).toEqual({ columnId: 'doing', swimlaneId: 'b' });
      expect(cards(cellElements()[4])).toEqual(['t1']);
    });
  });
});
