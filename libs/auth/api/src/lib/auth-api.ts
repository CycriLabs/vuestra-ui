export class AuthApi {
  static readonly base = 'auth';
  static readonly signIn = 'sign-in';
  static readonly user = 'user';

  get signInEndpoint() {
    return `${AuthApi.base}/${AuthApi.signIn}`;
  }

  get userEndpoint() {
    return `${AuthApi.base}/${AuthApi.user}`;
  }
}
