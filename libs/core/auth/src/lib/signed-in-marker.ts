import { Service } from '@angular/core';

const KEY = 'vuestra.signed-in';

/**
 * Remembers in the local storage, which all tabs share, that somebody is
 * signed in in this browser. It holds only this fact: no token and no name.
 */
@Service()
export class SignedInMarker {
  isSet(): boolean {
    return localStorage.getItem(KEY) !== null;
  }

  set() {
    localStorage.setItem(KEY, 'true');
  }

  remove() {
    localStorage.removeItem(KEY);
  }
}
