export class AuthApi {
  static readonly base = 'auth';
  static readonly signIn = 'sign-in';

  get signInEndpoint() {
    return `${AuthApi.base}/${AuthApi.signIn}`;
  }
}
