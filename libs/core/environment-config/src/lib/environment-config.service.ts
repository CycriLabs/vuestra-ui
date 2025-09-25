import { EnvironmentConfig } from './environment-config';

const CONFIG_URL = 'config.json';

export interface EnvironmentConfigOptions {
  /**
   * The URL to fetch the environment config from.
   */
  url: string;
  /**
   * The default configuration into which the fetched config will be merged. A
   * shallow merge is performed, so nested objects will be overwritten, not
   * merged. For example, if the default config has an `queryClient` object with
   * multiple properties, and the fetched config has an `queryClient` object
   * with only a subset of those properties, the merged config will only contain
   * the properties from the fetched config.
   *
   * In addition, the `defaultConfig` will be used if fetching the environment
   * config fails.
   */
  defaultConfig?: EnvironmentConfig;
}

export class EnvironmentConfigService {
  static async fetch(
    options: EnvironmentConfigOptions = { url: CONFIG_URL }
  ): Promise<EnvironmentConfig> {
    return fetch(options.url || CONFIG_URL)
      .then(response => {
        if (!response.ok) {
          throw new Error('Loading environment config failed');
        }
        return response.json();
      })
      .then(result => Object.assign({}, options.defaultConfig, result))
      .catch(() => options.defaultConfig);
  }
}
