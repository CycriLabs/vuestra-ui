import { InjectionToken } from '@angular/core';

const CONFIG_URL = 'assets/config.json';

interface Config {
  loggerLevel: number;
  baseUrlRest: string;
  authUrl: string;
}

export const APP_CONFIG = new InjectionToken<Config>('app.config');

export class ConfigService {
  static async loadConfig(): Promise<Config> {
    return fetch(CONFIG_URL).then(response => {
      if (!response.ok) {
        throw new Error('Loading environment configuration failed');
      }
      return response.json();
    });
  }
}
