import { Service } from '@angular/core';

const SIGNED_IN = 'vuestra.signed-in';
const SIGNED_OUT = 'vuestra.signed-out';

/**
 * Remembers in the local storage, which all tabs share, whether somebody is
 * signed in in this browser, or has signed out. It holds only these facts: no
 * token and no name. In a browser where nobody has signed in yet, or after a
 * session that ended by itself, nobody has signed out.
 */
@Service()
export class SignedInMarker {
  isSet(): boolean {
    return localStorage.getItem(SIGNED_IN) !== null;
  }

  isSignedOut(): boolean {
    return localStorage.getItem(SIGNED_OUT) !== null;
  }

  set() {
    localStorage.setItem(SIGNED_IN, 'true');
    localStorage.removeItem(SIGNED_OUT);
  }

  /** Only for a sign-out by the user. */
  setSignedOut() {
    // first, because other tabs react as soon as the other entry is gone
    localStorage.setItem(SIGNED_OUT, 'true');
    localStorage.removeItem(SIGNED_IN);
  }
}
