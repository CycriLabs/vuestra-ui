import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { CaptureService } from '../state/capture-service';
import { CaptureBox } from './capture-box';

describe('CaptureBox', () => {
  let fixture: ComponentFixture<CaptureBox>;
  let capture: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    localStorage.clear();
    capture = vi.fn(async () => ({ id: 'n1' }));
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        { provide: CaptureService, useValue: { capture } },
      ],
    });
    fixture = TestBed.createComponent(CaptureBox);
    await fixture.whenStable();
  });

  async function type(text: string, init: KeyboardEventInit = {}) {
    const textarea: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('textarea');
    textarea.value = text;
    textarea.dispatchEvent(new Event('input'));
    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...init })
    );
    // let the async save finish before the component is destroyed
    await new Promise(resolve => setTimeout(resolve));
    await fixture.whenStable();
  }

  it('should save to the inbox on Enter', async () => {
    await type('Milk');

    expect(capture).toHaveBeenCalledWith('Milk', { kind: 'inbox' }, false);
  });

  it('should save and open the note on Ctrl+Enter', async () => {
    await type('Milk', { ctrlKey: true });

    expect(capture).toHaveBeenCalledWith('Milk', { kind: 'inbox' }, true);
  });

  it('should not save on Shift+Enter', async () => {
    await type('Milk', { shiftKey: true });

    expect(capture).not.toHaveBeenCalled();
  });

  it('should save to the picked destination and remember it', async () => {
    const scratch: HTMLElement = fixture.nativeElement.querySelectorAll(
      'vx-select-button-option'
    )[1];
    scratch.click();
    await fixture.whenStable();

    await type('Milk');

    expect(capture).toHaveBeenCalledWith(
      'Milk',
      { kind: 'scratch', hours: expect.any(Number) },
      false
    );
    expect(localStorage.getItem('vuestra-notes.capture-destination')).toBe(
      'scratch'
    );
  });
});
