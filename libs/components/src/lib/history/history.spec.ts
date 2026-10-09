import { History } from './history';

describe('History', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts without undo or redo', () => {
    const history = new History<number>();

    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
    expect(history.undo(1)).toBeNull();
    expect(history.redo(1)).toBeNull();
  });

  it('undoes and redoes recorded changes', () => {
    const history = new History<number>();
    history.record(1);
    history.record(2);

    expect(history.undo(3)).toBe(2);
    expect(history.undo(2)).toBe(1);
    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(true);

    expect(history.redo(1)).toBe(2);
    expect(history.redo(2)).toBe(3);
    expect(history.canRedo()).toBe(false);
    expect(history.canUndo()).toBe(true);
  });

  it('drops the redo stack on a new record', () => {
    const history = new History<number>();
    history.record(1);
    history.undo(2);

    history.record(1);

    expect(history.canRedo()).toBe(false);
    expect(history.redo(5)).toBeNull();
  });

  it('merges records of the same group within the window', () => {
    vi.useFakeTimers();
    const history = new History<string>(100, 1000);

    history.record('', 'typing');
    vi.advanceTimersByTime(500);
    history.record('a', 'typing');
    vi.advanceTimersByTime(500);
    history.record('ab', 'typing');

    expect(history.undo('abc')).toBe('');
    expect(history.canUndo()).toBe(false);
  });

  it('extends the window with every merged record', () => {
    vi.useFakeTimers();
    const history = new History<string>(100, 1000);

    history.record('', 'typing');
    for (const value of ['a', 'ab', 'abc']) {
      vi.advanceTimersByTime(900);
      history.record(value, 'typing');
    }

    expect(history.undo('abcd')).toBe('');
    expect(history.canUndo()).toBe(false);
  });

  it('starts a new step once the window has passed', () => {
    vi.useFakeTimers();
    const history = new History<string>(100, 1000);

    history.record('', 'typing');
    vi.advanceTimersByTime(1000);
    history.record('a', 'typing');

    expect(history.undo('ab')).toBe('a');
    expect(history.undo('a')).toBe('');
  });

  it('does not merge different groups or ungrouped records', () => {
    const history = new History<number>();

    history.record(1, 'drag:a');
    history.record(2, 'drag:b');
    history.record(3);
    history.record(4);

    expect(history.undo(5)).toBe(4);
    expect(history.undo(4)).toBe(3);
    expect(history.undo(3)).toBe(2);
    expect(history.undo(2)).toBe(1);
  });

  it('does not merge into a group across undo', () => {
    const history = new History<string>();
    history.record('', 'typing');
    history.record('a', 'typing');
    history.undo('ab');

    history.record('', 'typing');

    expect(history.undo('x')).toBe('');
    expect(history.canUndo()).toBe(false);
  });

  it('keeps only the most recent steps up to the limit', () => {
    const history = new History<number>(2);
    history.record(1);
    history.record(2);
    history.record(3);

    expect(history.undo(4)).toBe(3);
    expect(history.undo(3)).toBe(2);
    expect(history.undo(2)).toBeNull();
  });

  it('clears undo and redo', () => {
    const history = new History<number>();
    history.record(1);
    history.record(2);
    history.undo(3);

    history.clear();

    expect(history.canUndo()).toBe(false);
    expect(history.canRedo()).toBe(false);
  });
});
