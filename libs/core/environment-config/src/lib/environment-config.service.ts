import { EnvironmentConfig } from './environment-config';

const CONFIG_URL = 'config.json';

export class EnvironmentConfigService {
  static async fetch(
    options: {
      url: string;
      defaultConfig?: EnvironmentConfig;
    } = { url: CONFIG_URL }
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
