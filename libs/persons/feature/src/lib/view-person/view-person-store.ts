import { HttpContext } from '@angular/common/http';
import { inject } from '@angular/core';
import { injectQuery, REDIRECT_ON_404 } from '@vuestra/core/http';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { injectParams } from '@vuestra/utilities/inject';
import { PATH_PARAM_UUID } from '../routes';

export class ViewPersonStore {
  private readonly repository = inject(PersonsRepository);

  private readonly personId = injectParams<string>(PATH_PARAM_UUID, {
    required: true,
  });

  readonly personQuery = injectQuery(() =>
    this.repository.person(this.personId(), {
      context: new HttpContext().set(REDIRECT_ON_404, true),
    })
  );
}
