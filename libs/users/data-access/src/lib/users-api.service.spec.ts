import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { PersonDto } from '@vuestra/persons/api';
import { firstValueFrom } from 'rxjs';
import { UsersApiService } from './users-api.service';

describe('UsersApiService', () => {
  let httpController: HttpTestingController;
  let service: UsersApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(UsersApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch the current user', async () => {
    const response = { id: '123' } satisfies Partial<PersonDto>;

    const result$ = service.me();
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/profile/me`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should update a user', async () => {
    const response = { id: '123' } satisfies Partial<PersonDto>;

    const result$ = service.update('123', { name: 'Test User' });
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'PATCH',
        url: `https://api.cycrilabs.com/api/business/command/users/123`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });

  it('should upload an avatar', async () => {
    const response = { id: '123' } satisfies Partial<PersonDto>;
    const file = new File([''], 'avatar.png', { type: 'image/png' });

    const result$ = service.uploadAvatar('123', file);
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/users/123/avatars`,
      })
      .flush(response);

    expect(await result).toBeDefined();
  });
});
