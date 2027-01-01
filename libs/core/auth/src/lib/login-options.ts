import { LoginOptions } from 'angular-oauth2-oidc';

/**
 * Whether the query string is the answer of the identity provider to a login:
 * `state` together with a `code`, or with an `error` if the login failed.
 */
function isLoginResponse(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.has('state') && (params.has('code') || params.has('error'));
}

/**
 * Lets the library read the URL only if it is the answer of a login. It would
 * otherwise take query parameters of the app, e.g. a filter by `state`, for
 * its own: it removes them from the URL and rejects the unknown `state`.
 */
export function loginOptions(search: string): LoginOptions {
  return isLoginResponse(search)
    ? {}
    : {
        // read instead of the URL; without the question mark the library
        // would fall back to the fragment of the URL
        customHashFragment: '#?',
        preventClearHashAfterLogin: true,
      };
}
