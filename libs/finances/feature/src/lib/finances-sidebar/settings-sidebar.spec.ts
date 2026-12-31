import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Dialog } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { SettingsSidebar } from './settings-sidebar';

describe('SettingsSidebar', () => {
  let openDialogs: unknown[];
  let popup: HTMLElement;

  function setup() {
    openDialogs = [];
    popup = document.body.appendChild(document.createElement('div'));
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
    popup.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
        ...init,
      })
    );
  }

  afterEach(() => popup.remove());

  it('goes back to Finances on Escape', () => {
    const navigate = setup();

    press();

    expect(navigate).toHaveBeenCalledWith(['finances']);
  });

  it.each(['dialog', 'menu', 'listbox', 'grid'])(
    'stays while a %s is open',
    role => {
      const navigate = setup();
      popup.className = 'cdk-overlay-pane';
      popup.innerHTML = `<div role="${role}"></div>`;

      press();

      expect(navigate).not.toHaveBeenCalled();
    }
  );

  it('leaves in spite of a tooltip', () => {
    const navigate = setup();
    popup.className = 'cdk-overlay-pane';
    popup.innerHTML = '<div role="tooltip"></div>';

    press();

    expect(navigate).toHaveBeenCalled();
  });

  it('stays if a dialog is open', () => {
    const navigate = setup();
    openDialogs.push({});

    press();

    expect(navigate).not.toHaveBeenCalled();
  });

  it('leaves if the focused element stops the key, like a menu trigger', () => {
    const navigate = setup();
    popup.addEventListener('keydown', event => event.stopPropagation());

    press();

    expect(navigate).toHaveBeenCalled();
  });

  it('stays while the key is held down and on other keys', () => {
    const navigate = setup();

    press({ repeat: true });
    press({ key: 'Enter' });

    expect(navigate).not.toHaveBeenCalled();
  });

  it('no longer listens once it is destroyed', () => {
    const navigate = setup();
    TestBed.resetTestingModule();

    press();

    expect(navigate).not.toHaveBeenCalled();
  });
});
