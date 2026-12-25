import { computed, inject, Signal } from '@angular/core';
import { PrincipalDto } from '@vuestra/access/api';
import { injectQuery } from '@vuestra/core/http';
import { UsersRepository } from '@vuestra/users/data-access';

/**
 * The current person as principal, `null` until loaded. The search for
 * principals leaves them out, so pickers offer them in addition.
 */
export function injectCurrentPrincipal(): Signal<PrincipalDto | null> {
  const repository = inject(UsersRepository);
  const query = injectQuery(() => repository.user());
  return computed(() => {
    const me = query.data();
    return me
      ? {
          type: 'PERSON',
          id: me.id,
          name: [me.firstName, me.lastName].filter(Boolean).join(' '),
          email: me.email,
          unknown: false,
        }
      : null;
  });
}
