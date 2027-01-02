import { ComponentFixture, TestBed } from '@angular/core/testing';
import Quill from 'quill';
import { VpInteractiveEditor } from './interactive-editor';

describe('VpInteractiveEditor', () => {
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

  const text = (element: HTMLElement) =>
    element.querySelector('vp-text-editor .ql-editor')?.textContent;

  /** Opens the editor and returns it once it shows the text. */
  async function edit(fixture: ComponentFixture<VpInteractiveEditor>) {
    fixture.nativeElement.querySelector('vp-editor-view').click();
    fixture.detectChanges();
    await vi.waitFor(() => expect(text(fixture.nativeElement)).toBeTruthy());
    const quill = Quill.find(
      fixture.nativeElement.querySelector('vp-text-editor .ql-container')
    ) as Quill;
    await fixture.whenStable();
    return quill;
  }

  async function createChanged() {
    const fixture = TestBed.createComponent(VpInteractiveEditor);
    fixture.componentRef.setInput('content', '<p>Saved</p>');
    await fixture.whenStable();
    const quill = await edit(fixture);
    quill.insertText(0, 'Not ', 'user');
    await fixture.whenStable();
    return fixture;
  }

  function click(element: HTMLElement, label: string) {
    Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.trim() === label)
      ?.click();
  }

  it('should stay open on Escape while the text is changed', async () => {
    const fixture = await createChanged();
    const element: HTMLElement = fixture.nativeElement;
    expect(fixture.componentInstance.hasUnsavedText()).toBe(true);

    // handled, so that a panel around the editor stays open as well
    expect(press()).toBe(true);
    await fixture.whenStable();
    expect(element.querySelector('vp-text-editor')?.textContent).toContain(
      'Not Saved'
    );

    click(element, 'Cancel');
    await fixture.whenStable();
    expect(element.querySelector('vp-text-editor')).toBeNull();
    expect(fixture.componentInstance.hasUnsavedText()).toBe(false);
  });

  it('should start with the saved text again after Cancel', async () => {
    const fixture = await createChanged();

    click(fixture.nativeElement, 'Cancel');
    await fixture.whenStable();

    expect((await edit(fixture)).getText().trim()).toBe('Saved');
  });

  it('should keep the typed text if saving it fails', async () => {
    const fixture = await createChanged();
    const edited = vi.fn();
    fixture.componentInstance.edited.subscribe(edited);

    click(fixture.nativeElement, 'Save');
    await fixture.whenStable();
    expect(edited).toHaveBeenCalledOnce();

    // the content stays the same without a saved change
    expect((await edit(fixture)).getText().trim()).toBe('Not Saved');
  });
});
