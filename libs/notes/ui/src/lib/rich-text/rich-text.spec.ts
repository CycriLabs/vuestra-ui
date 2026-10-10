import { ComponentFixture, TestBed } from '@angular/core/testing';
import type Quill from 'quill';
import { LinkTrigger, RichText } from './rich-text';

const LINKED =
  '<p>See <a class="note-link" data-note-link="42" href="notes/n/42">Plan</a> for details</p>';

describe('RichText', () => {
  let fixture: ComponentFixture<RichText>;
  let changes: string[];

  beforeAll(() => {
    // jsdom has no layout; Quill measures ranges for the caret position
    Range.prototype.getBoundingClientRect ??= () => new DOMRect();
    Range.prototype.getClientRects ??= () => [] as unknown as DOMRectList;
  });

  async function create(html = '') {
    fixture = TestBed.createComponent(RichText);
    fixture.componentRef.setInput('html', html);
    changes = [];
    fixture.componentInstance.htmlChange.subscribe(value =>
      changes.push(value)
    );
    await fixture.whenStable();
    await vi.waitFor(() => expect(editor()).toBeTruthy());
    await fixture.whenStable();
  }

  function editor(): Quill {
    return (fixture.componentInstance as unknown as { quill: Quill }).quill;
  }

  function root(): HTMLElement {
    return fixture.nativeElement.querySelector('.ql-editor');
  }

  it('should show the initial HTML with its note links', async () => {
    await create(LINKED);

    expect(root().innerHTML).toBe(LINKED);
    expect(changes).toEqual([]);
  });

  it("should emit Quill's own HTML with regular spaces", async () => {
    await create(LINKED);

    editor().insertText(editor().getLength() - 1, '.', 'user');
    await fixture.whenStable();

    expect(changes).toEqual([LINKED.replace('details', 'details.')]);
  });

  it('should emit an empty string when cleared', async () => {
    await create('<p>Text</p>');

    editor().deleteText(0, editor().getLength(), 'user');
    await fixture.whenStable();

    expect(changes).toEqual(['']);
  });

  it('should apply external HTML without echoing it', async () => {
    await create('<p>First</p>');

    fixture.componentRef.setInput('html', LINKED);
    await fixture.whenStable();

    expect(root().innerHTML).toBe(LINKED);
    expect(changes).toEqual([]);
  });

  it('should not reapply its own changes', async () => {
    await create('<p>Text</p>');
    editor().setSelection(4, 0, 'silent');
    editor().insertText(4, '!', 'user');
    await fixture.whenStable();
    const setContents = vi.spyOn(editor(), 'setContents');

    fixture.componentRef.setInput('html', changes[0]);
    await fixture.whenStable();

    expect(setContents).not.toHaveBeenCalled();
    expect(changes).toEqual(['<p>Text!</p>']);
  });

  it('should apply an undo that happens before change detection', async () => {
    await create('<p>Text</p>');
    editor().insertText(4, '!', 'user');

    // the host takes the change and undoes it within the same tick
    fixture.componentRef.setInput('html', '<p>Text!</p>');
    fixture.componentRef.setInput('html', '<p>Text</p>');
    await fixture.whenStable();

    expect(root().innerHTML).toBe('<p>Text</p>');
  });

  it('should keep the caret when external HTML is applied', async () => {
    await create('<p>Some text</p>');
    editor().focus();
    editor().setSelection(4, 0, 'silent');

    fixture.componentRef.setInput('html', '<p>Some other text</p>');
    await fixture.whenStable();

    expect(editor().getSelection()?.index).toBe(4);
  });

  it('should replace [[ with a note link', async () => {
    await create('<p>Text</p>');
    const triggers: LinkTrigger[] = [];
    fixture.componentInstance.linkTrigger.subscribe(t => triggers.push(t));
    // jsdom doesn't move the caret on insert, as typing in a browser does
    const caret = vi
      .spyOn(editor(), 'getSelection')
      .mockReturnValue({ index: 7, length: 0 });
    editor().insertText(4, ' [[', 'user');
    caret.mockRestore();
    await fixture.whenStable();

    expect(triggers.length).toBe(1);

    fixture.componentInstance.insertNoteLink('42', 'Plan');
    await fixture.whenStable();

    expect(changes.at(-1)).toBe(
      '<p>Text <a class="note-link" data-note-link="42" href="notes/n/42">Plan</a> </p>'
    );
  });

  it('should emit the note ID when a note link is clicked', async () => {
    await create(LINKED);
    const opened: string[] = [];
    fixture.componentInstance.openNote.subscribe(id => opened.push(id));

    root().querySelector<HTMLElement>('a[data-note-link]')?.click();

    expect(opened).toEqual(['42']);
  });
});
