import { TestBed } from '@angular/core/testing';
import { AuthService } from '@vuestra/core/auth';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import de from '../../../public/i18n/de.json';
import en from '../../../public/i18n/en.json';
import { SessionEnded } from './session-ended';

describe('SessionEnded', () => {
  function setup(defaultLang: string) {
    const signIn = vi.fn();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en, de },
          translocoConfig: { availableLangs: ['en', 'de'], defaultLang },
          preloadLangs: true,
        }),
      ],
      providers: [{ provide: AuthService, useValue: { signIn } }],
    });
    const fixture = TestBed.createComponent(SessionEnded);
    fixture.detectChanges();
    return { signIn, element: fixture.nativeElement as HTMLElement };
  }

  it.each([
    ['en', 'Your session has ended.', 'Sign in'],
    ['de', 'Ihre Sitzung ist beendet.', 'Anmelden'],
  ])('shows the message in %s', (lang, message, button) => {
    const { element } = setup(lang);

    expect(element.textContent).toContain(message);
    expect(element.querySelector('button')?.textContent?.trim()).toBe(button);
  });

  it('starts a sign-in only when the user asks for it', () => {
    const { element, signIn } = setup('en');
    expect(signIn).not.toHaveBeenCalled();

    element.querySelector('button')?.click();

    expect(signIn).toHaveBeenCalledOnce();
  });
});
