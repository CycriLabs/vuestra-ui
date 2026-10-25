import { ComponentFixture, TestBed } from '@angular/core/testing';
import type Quill from 'quill';
import { VpTextEditor, TextEditorHtml } from './text-editor';

describe('VpTextEditor', () => {
  let fixture: ComponentFixture<VpTextEditor>;
  let values: (string | null)[];

  async function create(html?: TextEditorHtml): Promise<Quill> {
    fixture = TestBed.createComponent(VpTextEditor);
    if (html) {
      fixture.componentRef.setInput('html', html);
    }
    values = [];
    fixture.componentInstance.value.subscribe(value => values.push(value));
    const created = new Promise<Quill>(resolve =>
      fixture.componentInstance.editorCreated.subscribe(resolve)
    );
    await fixture.whenStable();
    return created;
  }

  it('should emit semantic HTML by default', async () => {
    const quill = await create();

    quill.insertText(0, 'Hello world', 'user');
    await fixture.whenStable();

    expect(values).toEqual(['<p>Hello&nbsp;world</p>']);
  });

  it("should emit Quill's own HTML", async () => {
    const quill = await create('editor');

    quill.insertText(0, 'Hello world', 'user');
    await fixture.whenStable();

    expect(values).toEqual(['<p>Hello world</p>']);
  });

  it('should emit null when emptied', async () => {
    const quill = await create('editor');
    quill.insertText(0, 'Hello', 'user');

    quill.deleteText(0, quill.getLength(), 'user');
    await fixture.whenStable();

    expect(values).toEqual(['<p>Hello</p>', null]);
  });

  it('should use the bubble theme', async () => {
    fixture = TestBed.createComponent(VpTextEditor);
    fixture.componentRef.setInput('theme', 'bubble');
    await fixture.whenStable();

    await vi.waitFor(() =>
      expect(fixture.nativeElement.querySelector('.ql-bubble')).toBeTruthy()
    );
  });
});
