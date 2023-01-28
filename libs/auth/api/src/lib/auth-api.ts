/**
 * TODO(Marc): must be generified (#90)
 */
export class AuthApi {
  static readonly base = 'http://localhost:40800/realms/default';
  static readonly signIn = 'protocol/openid-connect/token';
  static readonly user = 'protocol/openid-connect/userinfo';

  static get signInEndpoint() {
    return `${AuthApi.base}/${AuthApi.signIn}`;
  }

  static get userEndpoint() {
    return `${AuthApi.base}/${AuthApi.user}`;
  }
}
