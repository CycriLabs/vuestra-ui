import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { InkTool } from './ink-preferences';
import { VpInkToolbar } from './ink-toolbar';

@Component({
  imports: [VpInkToolbar],
  template: `
    <vp-ink-toolbar [shortcuts]="shortcuts()" [tools]="tools" [(tool)]="tool" />
    <input />
  `,
})
class TestHostComponent {
  readonly tools: InkTool[] = ['select', 'pen', 'highlighter', 'eraser'];
  readonly tool = signal<InkTool>('select');
  readonly shortcuts = signal(true);
}

describe('VpInkToolbar', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  function press(key: string, init: KeyboardEventInit = {}, target = document) {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('selects tools with number keys in their order', () => {
    const event = press('2');

    expect(host.tool()).toBe('pen');
    expect(event.defaultPrevented).toBe(true);

    press('4');
    expect(host.tool()).toBe('eraser');
  });

  it('ignores numbers without a tool', () => {
    host.tool.set('pen');
    fixture.detectChanges();

    const event = press('5');

    expect(host.tool()).toBe('pen');
    expect(event.defaultPrevented).toBe(false);
  });

  it('returns to select on Escape', () => {
    host.tool.set('highlighter');
    fixture.detectChanges();

    press('Escape');

    expect(host.tool()).toBe('select');
  });

  it('ignores keys with modifiers and while typing in a form field', () => {
    press('2', { ctrlKey: true });
    expect(host.tool()).toBe('select');

    const input = fixture.nativeElement.querySelector('input');
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: '2', bubbles: true })
    );
    expect(host.tool()).toBe('select');
  });

  it('does nothing when shortcuts are disabled', () => {
    host.shortcuts.set(false);
    fixture.detectChanges();

    press('2');

    expect(host.tool()).toBe('select');
  });
});
