import { injectParams } from 'ngxtension/inject-params';

export { injectParams } from 'ngxtension/inject-params';
export { linkedQueryParam } from 'ngxtension/linked-query-param';

export const injectParam = <T>(param: string) =>
  injectParams(params => params[param] as T);
