import { TestBed } from '@angular/core/testing';
import { AuthService } from '@vuestra/core/auth';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import de from '../../../public/i18n/de.json';
import en from '../../../public/i18n/en.json';
import { SignOutIncomplete } from './sign-out-incomplete';

describe('SignOutIncomplete', () => {
  function setup(defaultLang: string) {
    const completeSignOut = vi.fn(() => Promise.resolve(false));
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en, de },
          translocoConfig: { availableLangs: ['en', 'de'], defaultLang },
          preloadLangs: true,
        }),
      ],
      providers: [{ provide: AuthService, useValue: { completeSignOut } }],
    });
    const fixture = TestBed.createComponent(SignOutIncomplete);
    fixture.detectChanges();
    return {
      fixture,
      completeSignOut,
      element: fixture.nativeElement as HTMLElement,
    };
  }

  it.each([
    [
      'en',
      'You are signed out of Vuestra, but your session could not be ended.',
      'Try again',
    ],
    [
      'de',
      'Sie sind von Vuestra abgemeldet, aber Ihre Sitzung konnte nicht beendet werden.',
      'Erneut versuchen',
    ],
  ])('shows the message in %s', (lang, message, retry) => {
    const { element } = setup(lang);

    expect(element.textContent).toContain(message);
    expect(element.querySelector('button')?.textContent?.trim()).toBe(retry);
  });

  it('tries again when the user asks for it, once at a time', async () => {
    const { element, fixture, completeSignOut } = setup('en');
    const button = element.querySelector('button');
    expect(completeSignOut).not.toHaveBeenCalled();

    button?.click();
    fixture.detectChanges();
    expect(button?.disabled).toBe(true);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(completeSignOut).toHaveBeenCalledOnce();
    expect(button?.disabled).toBe(false);
  });
});
