import { AuthConfig } from 'angular-oauth2-oidc';

export interface AuthConfigOptions {
  iamServer: string;
  realm: string;
  clientId: string;
  redirectUri?: string;
  postLogoutPathname?: string;
  forceLogin?: boolean;
  showDebugInformation?: boolean;
  requireHttps?: boolean | 'remoteOnly';
  resourceServer?: {
    allowedUrls?: Array<string>;
    sendAccessToken: boolean;
  };
}

/**
 * Creates an authentication configuration object for angular-oauth2-oidc.
 *
 * @param options The configuration options for the auth setup
 * @returns An AuthConfig object for angular-oauth2-oidc configuration
 */
export function createAuthConfig(options: AuthConfigOptions): AuthConfig {
  return {
    // URL of the Identity Provider
    // We check for the URL to start with http/https to simplify configuration,
    // i.e. if nothing is configured, it should simply take the default on the
    // deployed host
    issuer: `${options.iamServer.startsWith('http') ? '' : window.location.origin}${options.iamServer}/realms/${options.realm}`,

    // URL of the SPA to redirect the user to after login
    redirectUri:
      options.redirectUri || window.location.origin + window.location.pathname,
    postLogoutRedirectUri:
      window.location.origin + '/' + (options.postLogoutPathname ?? ''),

    // Allows to disable HTTPS check. Ideally only used during development
    requireHttps: options.requireHttps ?? 'remoteOnly',

    // Always preserve the original route with query parameters
    preserveRequestedRoute: true,

    // The SPA's id. The SPA is registered with this id at the auth-server
    // clientId: 'server.code',
    clientId: options.clientId,

    responseType: 'code',

    // set the scope for the permissions the client should request
    // These are defined by OIDC. Don't request offline_access: Keycloak would
    // then keep no session in the browser, and every new tab would ask for the
    // login. The code flow returns a refresh token without it.
    scope: 'openid profile email',

    showDebugInformation: options.showDebugInformation || false,

    timeoutFactor: 0.75,
  };
}
