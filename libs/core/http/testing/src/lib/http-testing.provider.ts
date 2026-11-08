import { provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import {
  type HttpConfigOptions,
  MODULE_CONFIGS,
  provideHttp,
} from '@vuestra/core/http';

const DEFAULT_OPTIONS: HttpConfigOptions = {
  apiGateway: 'https://api.cycrilabs.com',
  apiUrl: 'https://api.cycrilabs.com',
  batchesUrl: 'https://batches.cycrilabs.com',
  queryClient: { retry: false },
  // mounting the devtools into jsdom blocks the event loop for seconds on a
  // busy CI runner, at whatever point of a test their import resolves
  devtools: false,
};

/**
 * Provides the HTTP testing environment with default options.
 *
 * @param options HTTP configuration options for testing.
 * @param moduleNames Array of module names for simple module configuration.
 * @returns The environment providers for the HTTP testing.
 */
export function provideHttpTesting(
  options: HttpConfigOptions = DEFAULT_OPTIONS,
  moduleNames: string[] = ['api', 'batches']
): EnvironmentProviders {
  const moduleConfigProviders = moduleNames.map(moduleName => ({
    provide: MODULE_CONFIGS,
    useValue: {
      moduleName,
    },
    multi: true,
  }));

  return makeEnvironmentProviders([
    provideHttp(Object.assign({}, DEFAULT_OPTIONS, options)),
    provideHttpClientTesting(),
    ...moduleConfigProviders,
  ]);
}
