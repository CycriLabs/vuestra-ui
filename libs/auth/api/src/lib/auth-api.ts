/**
 * TODO(Marc): must be generified (#90)
 */
export class AuthApi {
  static readonly signIn = 'protocol/openid-connect/token';
  static readonly user = 'protocol/openid-connect/userinfo';

  static get signInEndpoint() {
    return AuthApi.signIn;
  }

  static get userEndpoint() {
    return AuthApi.user;
  }
}
