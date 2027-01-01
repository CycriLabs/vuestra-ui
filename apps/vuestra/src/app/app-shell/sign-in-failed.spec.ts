import { TestBed } from '@angular/core/testing';
import { AuthService } from '@vuestra/core/auth';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import de from '../../../public/i18n/de.json';
import en from '../../../public/i18n/en.json';
import { SignInFailed } from './sign-in-failed';

describe('SignInFailed', () => {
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
    const fixture = TestBed.createComponent(SignInFailed);
    fixture.detectChanges();
    return { signIn, element: fixture.nativeElement as HTMLElement };
  }

  it.each([
    ['en', 'The sign-in failed.', 'Try again'],
    ['de', 'Die Anmeldung ist fehlgeschlagen.', 'Erneut versuchen'],
  ])('shows the message in %s', (lang, message, retry) => {
    const { element } = setup(lang);

    expect(element.textContent).toContain(message);
    expect(element.querySelector('button')?.textContent?.trim()).toBe(retry);
  });

  it('starts a new sign-in only when the user asks for it', () => {
    const { element, signIn } = setup('en');
    expect(signIn).not.toHaveBeenCalled();

    element.querySelector('button')?.click();

    expect(signIn).toHaveBeenCalledOnce();
  });
});
