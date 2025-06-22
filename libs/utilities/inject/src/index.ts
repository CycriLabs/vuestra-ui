import { injectParams } from 'ngxtension/inject-params';

export { injectParams } from 'ngxtension/inject-params';

export const injectParam = <T>(param: string) =>
  injectParams(params => params[param] as T);
