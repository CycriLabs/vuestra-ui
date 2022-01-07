export class AuthApi {
  static readonly base = 'auth';
  static readonly signIn = 'sign-in';
  static readonly user = 'user';

  static get signInEndpoint() {
    return `${AuthApi.base}/${AuthApi.signIn}`;
  }

  static get userEndpoint() {
    return `${AuthApi.base}/${AuthApi.user}`;
  }
}
