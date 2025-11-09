import { HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import {
  CollectionRequestDto,
  mutationOptions,
  QueryClient,
  queryOptions,
} from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { milliseconds } from '@eam-js/core/time';
import { CreatePersonDto } from '@eam-js/persons/api';
import { lastValueFrom } from 'rxjs';
import { PERSONS_KEYS, PersonsClient } from './persons-client';

/**
 * Time in milliseconds before person data is considered stale.
 */
const STALE_TIME_MS = milliseconds({ minutes: 5 });

@Injectable({ providedIn: 'root' })
export class PersonsRepository {
  private readonly toast = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly client = inject(PersonsClient);

  persons({ $top, $skip }: CollectionRequestDto) {
    return queryOptions({
      queryKey: PERSONS_KEYS.criteria({ $top, $skip }),
      queryFn: () => lastValueFrom(this.client.read({ $top, $skip })),
    });
  }

  person(
    personId: string,
    options?: {
      context?: HttpContext;
    }
  ) {
    return queryOptions({
      queryKey: PERSONS_KEYS.person(personId),
      queryFn: () => lastValueFrom(this.client.readOne(personId, options)),
      staleTime: STALE_TIME_MS,
      enabled: !!personId,
    });
  }

  createPerson() {
    return mutationOptions({
      mutationFn: ({ payload }: { payload: CreatePersonDto }) =>
        lastValueFrom(this.client.create(createPayload(payload))),
      onSuccess: result => {
        this.toast.success({
          title: 'persons.notifications.personCreated.title',
          message: 'persons.notifications.personCreated.message',
          params: {
            person: result.data,
          },
        });
        this.queryClient.invalidateQueries({
          queryKey: PERSONS_KEYS.criteriaBase(),
        });
      },
    });
  }
}
