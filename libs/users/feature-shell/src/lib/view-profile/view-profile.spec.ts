import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { UsersApiService } from '@vuestra/users/data-access';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { ViewProfile } from './view-profile';

describe('ViewProfile', () => {
  let fixture: ComponentFixture<ViewProfile>;
  const me = vi.fn();

  async function render() {
    fixture = TestBed.createComponent(ViewProfile);
    fixture.detectChanges();
    await settleFixture(fixture);
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ViewProfile,
        TranslocoTestingModule.forRoot({
          langs: { en: { settings: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: UsersApiService, useValue: { me } },
      ],
    }).compileComponents();
  });

  it('shows the own person', async () => {
    me.mockReturnValue(
      of({ id: 'person-1', firstName: 'Mia', lastName: 'Berg' })
    );

    const element = await render();

    expect(element.textContent).toContain('Mia Berg');
  });

  it('shows only a message if the own person cannot be read', async () => {
    me.mockReturnValue(throwError(() => new ApiError('Not found', 404)));

    const element = await render();

    expect(element.textContent).toContain('Your profile could not be loaded.');
    expect(element.querySelector('button')).toBeNull();
  });
});
