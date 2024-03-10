import { InjectionToken } from '@angular/core';
import { EnvironmentConfig } from './environment-config';

export const ENVIRONMENT_CONFIG = new InjectionToken<EnvironmentConfig>(
  '[@eam-js/core/environment-config] Configuration'
);
