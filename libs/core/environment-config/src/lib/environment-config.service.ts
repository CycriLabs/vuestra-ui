import { EnvironmentConfig } from './environment-config';

const CONFIG_URL = 'assets/config.json';

export class EnvironmentConfigService {
  static async fetch(url = CONFIG_URL): Promise<EnvironmentConfig> {
    return fetch(url).then(response => {
      if (!response.ok) {
        throw new Error('Loading environment config failed');
      }
      return response.json();
    });
  }
}
