import { HttpContext } from '@angular/common/http';
import { inject } from '@angular/core';
import { injectQuery, REDIRECT_ON_404 } from '@eam-js/core/http';
import { injectParam } from '@eam-js/utilities/inject';
import {
  PERSONS_KEYS,
  PersonsApiService,
} from 'libs/persons/data-access/src/lib/persons-api.service';
import { lastValueFrom } from 'rxjs';
import { PATH_PARAM_UUID } from '../routes';

export class ViewPersonStore {
  private readonly personsApiService = inject(PersonsApiService);

  private readonly personId = injectParam<string>(PATH_PARAM_UUID);

  readonly personQuery = injectQuery(() => ({
    queryKey: PERSONS_KEYS.person(this.personId()),
    queryFn: () =>
      lastValueFrom(
        this.personsApiService.readOne(this.personId(), {
          context: new HttpContext().set(REDIRECT_ON_404, true),
        })
      ),
  }));
}
