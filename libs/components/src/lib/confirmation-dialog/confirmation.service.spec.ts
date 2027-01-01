import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '../dialog';
import { ConfirmationDialogData } from './confirmation-dialog';
import { ConfirmationService } from './confirmation.service';

describe('ConfirmationService', () => {
  const dialog = () => document.querySelector('vx-confirmation-dialog');
  const buttons = () =>
    Array.from(dialog()?.querySelectorAll('button') ?? []).map(button =>
      button.textContent?.trim()
    );

  // jsdom has no layout, without which the CDK finds nothing to focus
  beforeEach(() =>
    vi
      .spyOn(Element.prototype, 'getClientRects')
      .mockReturnValue([new DOMRect()] as unknown as DOMRectList)
  );
  afterEach(() => vi.restoreAllMocks());

  async function open(data: Partial<ConfirmationDialogData> = {}) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              confirmationService: { confirm: 'Confirm', cancel: 'Cancel' },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [DEFAULT_DIALOG_CONFIG_PROVIDER],
    });
    const results: boolean[] = [];
    TestBed.inject(ConfirmationService)
      .open({ title: 'Title', message: 'Message', ...data })
      .subscribe(result => results.push(result));
    await vi.waitFor(() =>
      expect(dialog()?.contains(document.activeElement)).toBe(true)
    );
    return results;
  }

  function pressEscape() {
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        keyCode: 27,
        bubbles: true,
        cancelable: true,
      })
    );
  }

  it('ignores Escape and focuses "Cancel" by default', async () => {
    const results = await open();

    expect(buttons()).toEqual(['Cancel', 'Confirm']);
    expect(document.activeElement?.textContent?.trim()).toBe('Cancel');
    pressEscape();
    expect(dialog()).not.toBeNull();
    expect(results).toEqual([]);
  });

  it('takes labels, and cancels on Escape if allowed', async () => {
    const results = await open({
      confirmLabel: 'Discard',
      cancelLabel: 'Keep editing',
      dismissible: true,
    });

    expect(buttons()).toEqual(['Keep editing', 'Discard']);
    expect(document.activeElement?.textContent?.trim()).toBe('Keep editing');
    pressEscape();
    expect(dialog()).toBeNull();
    expect(results).toEqual([false]);
  });
});
