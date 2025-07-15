import { AuthConfig } from 'angular-oauth2-oidc';

export const authCodeFlowConfig: AuthConfig = {
  issuer: 'http://keycloak:8080/realms/eam',
  redirectUri: window.location.origin + window.location.pathname,
  clientId: 'eam-js',
  responseType: 'code',
  scope: 'openid profile email offline_access',
  showDebugInformation: true,
  timeoutFactor: 0.75,
  requireHttps: false,
};
