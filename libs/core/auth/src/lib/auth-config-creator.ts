import { HttpConfiguration } from '@eam-js/core/http';
import { AuthConfig, OAuthModuleConfig } from 'angular-oauth2-oidc';

export interface AuthConfigOptions {
  // TODO: remove the issuer property
  issuer: string;
  iamServer: string;
  realm: string;
  clientId: string;
  redirectUri?: string;
  forceLogin?: boolean;
  showDebugInformation?: boolean;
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
    // Url of the Identity Provider
    issuer: options.issuer || `${options.iamServer}/realms/${options.realm}`,

    // URL of the SPA to redirect the user to after login
    redirectUri:
      options.redirectUri || window.location.origin + window.location.pathname,

    // The SPA's id. The SPA is registered with this id at the auth-server
    // clientId: 'server.code',
    clientId: options.clientId,

    responseType: 'code',

    // set the scope for the permissions the client should request
    // The first four are defined by OIDC.
    // Important: Request offline_access to get a refresh token
    scope: 'openid profile email offline_access',

    showDebugInformation: options.showDebugInformation || false,

    timeoutFactor: 0.75,
    requireHttps: false,
  };
}

/**
 * Creates the OAuthModuleConfig for the application based on the provided HTTP configuration.
 * This configuration specifies which URLs are considered part of the resource server
 * and whether access tokens should be sent with requests to those URLs.
 */
export function createAuthModuleConfig(
  httpConfiguration: HttpConfiguration
): OAuthModuleConfig {
  const { apiUrl, batchesUrl } = httpConfiguration;
  return {
    resourceServer: {
      allowedUrls: [apiUrl, batchesUrl],
      sendAccessToken: true,
    },
  };
}
