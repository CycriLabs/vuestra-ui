import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Dialog } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { SettingsSidebar } from './settings-sidebar';

describe('SettingsSidebar', () => {
  let openDialogs: unknown[];
  let element: HTMLElement;

  function setup() {
    openDialogs = [];
    element = document.body.appendChild(document.createElement('div'));
    TestBed.configureTestingModule({
      imports: [
        SettingsSidebar,
        TranslocoTestingModule.forRoot({ langs: { en: {} } }),
      ],
      providers: [
        provideRouter([]),
        { provide: Dialog, useValue: { openDialogs } },
      ],
    });
    TestBed.createComponent(SettingsSidebar).detectChanges();
    return vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  }

  function press(init: KeyboardEventInit = {}) {
    element.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        ...init,
      })
    );
  }

  afterEach(() => element.remove());

  it('goes back to Finances on Escape', () => {
    const navigate = setup();

    press();

    expect(navigate).toHaveBeenCalledWith(['finances']);
  });

  it.each(['stopPropagation', 'preventDefault'] as const)(
    'stays if a popup used the key (%s)',
    method => {
      const navigate = setup();
      element.addEventListener('keydown', event => event[method]());

      press();

      expect(navigate).not.toHaveBeenCalled();
    }
  );

  it('stays if a dialog is open', () => {
    const navigate = setup();
    openDialogs.push({});

    press();

    expect(navigate).not.toHaveBeenCalled();
  });

  it('stays while the key is held down', () => {
    const navigate = setup();

    press({ repeat: true });

    expect(navigate).not.toHaveBeenCalled();
  });
});
