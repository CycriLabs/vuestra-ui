import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type Quill from 'quill';
import { VpInteractiveEditor } from './interactive-editor';
import { VpTextEditor } from './text-editor';

describe('VpInteractiveEditor', () => {
  // the editor loads it on demand, which can take longer than a test waits
  beforeAll(() => import('quill'), 30_000);

  function press() {
    const event = new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(event);
    return event.defaultPrevented;
  }

  it('should cancel editing on Escape and mark the key as handled', async () => {
    const fixture = TestBed.createComponent(VpInteractiveEditor);
    const element: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(press()).toBe(false);

    element.querySelector<HTMLElement>('vp-editor-view')?.click();
    await fixture.whenStable();
    expect(element.querySelector('vp-text-editor')).not.toBeNull();

    expect(press()).toBe(true);
    await fixture.whenStable();
    expect(element.querySelector('vp-text-editor')).toBeNull();
  });

  it('should stay open on Escape while the text is changed', async () => {
    const fixture = TestBed.createComponent(VpInteractiveEditor);
    fixture.componentRef.setInput('content', '<p>Saved</p>');
    const element: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    element.querySelector<HTMLElement>('vp-editor-view')?.click();
    fixture.detectChanges();
    const editor: VpTextEditor = fixture.debugElement.query(
      By.directive(VpTextEditor)
    ).componentInstance;
    const quill = await new Promise<Quill>(resolve =>
      editor.editorCreated.subscribe(resolve)
    );
    quill.insertText(0, 'Not ', 'user');
    await fixture.whenStable();

    // handled, so that a panel around the editor stays open as well
    expect(press()).toBe(true);
    await fixture.whenStable();
    expect(element.querySelector('vp-text-editor')?.textContent).toContain(
      'Not Saved'
    );

    Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.trim() === 'Cancel')
      ?.click();
    await fixture.whenStable();
    expect(element.querySelector('vp-text-editor')).toBeNull();
  });
});
