import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  CollectionRequestDto,
  createPayload,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { mutationOptions, QueryClient, queryOptions } from '@vuestra/core/http';
import { milliseconds } from '@vuestra/core/time';
import { CreatePersonDto, PersonDto } from '@vuestra/persons/api';
import { lastValueFrom } from 'rxjs';
import { PERSONS_KEYS, PersonsClient } from './persons-client';

/**
 * Time in milliseconds before person data is considered stale.
 */
const STALE_TIME_MS = milliseconds({ minutes: 5 });

@Service()
export class PersonsRepository {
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
      meta: {
        notify: {
          success: {
            title: 'persons.notifications.personCreated.title',
            message: 'persons.notifications.personCreated.message',
            params: (result: ProcessResponseDto<PersonDto>) => ({
              person: result.data,
            }),
          },
        },
      },
      onSuccess: () => {
        this.queryClient.invalidateQueries({
          queryKey: PERSONS_KEYS.criteriaBase(),
        });
      },
    });
  }
}
