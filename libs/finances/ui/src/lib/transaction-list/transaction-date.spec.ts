import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { TransactionDate } from './transaction-date';

describe('TransactionDate', () => {
  function render(date: string, time?: string): string {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    const fixture = TestBed.createComponent(TransactionDate);
    fixture.componentRef.setInput('transaction', { date, time });
    fixture.detectChanges();
    return fixture.nativeElement.textContent.trim();
  }

  it('should show only the day without a time', () => {
    expect(render('2026-12-22')).toBe('Dec 22, 2026');
  });

  it('should show the time as booked', () => {
    expect(render('2026-12-22', '23:45:00')).toMatch(
      /^Dec 22, 2026, 11:45\sPM$/
    );
  });
});
