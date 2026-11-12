import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  const toasts = () => Array.from(document.querySelectorAll('vx-toast'));

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              saved: 'Execution {{ id }} started',
              open: 'Open execution {{ id }}',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    service = TestBed.inject(ToastService);
  });

  afterEach(() => document.querySelector('vx-toast-container')?.remove());

  const render = () => TestBed.inject(ApplicationRef).whenStable();

  it('shows the translated message', async () => {
    service.success({ message: 'saved', params: { id: 12 } });
    await render();

    expect(toasts()[0]?.textContent).toContain('Execution 12 started');
    expect(toasts()[0]?.querySelector('button')).toBeNull();
  });

  it('runs the action and dismisses the toast', async () => {
    const run = vi.fn();
    service.success({
      message: 'saved',
      params: { id: 12 },
      action: { label: 'open', run },
    });
    await render();

    const button = toasts()[0]?.querySelector('button');
    expect(button?.textContent?.trim()).toBe('Open execution 12');

    button?.click();
    await render();

    expect(run).toHaveBeenCalledOnce();
    expect(toasts()).toHaveLength(0);
  });
});
