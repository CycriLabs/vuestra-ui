import { AuthConfig } from 'angular-oauth2-oidc';

export interface AuthConfigOptions {
  issuer: string;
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
export function createAuthConfig(
  options: Partial<AuthConfigOptions>
): AuthConfig {
  return {
    // URL of the Identity Provider
    // We check for the URL to start with http/https to simplify configuration,
    // i.e. if nothing is configured, it should simply take the default on the
    // deployed host
    issuer:
      options.issuer ||
      `${options.iamServer?.startsWith('http') ? '' : window.location.origin}${options.iamServer}/realms/${options.realm}`,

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
    clientId: options.clientId || 'eam-js',

    responseType: 'code',

    // set the scope for the permissions the client should request
    // The first four are defined by OIDC.
    // Important: Request offline_access to get a refresh token
    scope: 'openid profile email offline_access',

    showDebugInformation: options.showDebugInformation || false,

    timeoutFactor: 0.75,
  };
}
