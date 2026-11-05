import { inject, Injectable, InjectionToken } from '@angular/core';

/**
 * The API gateway is the base URL for all API requests. It is used as a prefix
 * for all API requests, and the specific module URLs or context paths are
 * appended to it.
 * If not provided, API requests will be made to the root of the current domain,
 * depending on the configuration of the module URLs or context paths.
 */
export const API_GATEWAY = new InjectionToken<string>(
  '[@vuestra/core/http] API Gateway'
);

/**
 * Specifies a module configuration for HTTP requests. This can be used to
 * differentiate between different types of requests, for example between
 * queries and mutations, or between different modules of the application.
 */
export interface ModuleConfig {
  /**
   * The name of the module. The module name is used to match placeholders
   * within URLs and replace them with the corresponding URL or context path.
   * For example, if the module name is 'batches', and the URL contains the
   * placeholder '{batches}', this placeholder will be replaced with the URL
   * or context path configured for the 'batches' module.
   */
  moduleName: string;
  /**
   * Optional URL for the module. If not provided, the URL will be constructed
   * by appending the context path to the API_GATEWAY. If provided, this URL
   * will be used as is for the requests that match the module name, without
   * appending any context.
   */
  url?: string;
  /**
   * The context path for the module. This is the path that will be appended to
   * the API_GATEWAY to construct the full URL for the requests that match the
   * module name. This is only used if the URL is not provided.
   *
   * For example, if the context path is 'projects', and the API_GATEWAY is
   * 'https://api.example.com', the full URL for the requests that match the
   * module name will be 'https://api.example.com/projects'.
   *
   * If not provided, the context path will default to the module name,
   * so in this case it would default to 'projects' as well, resulting in the
   * same full URL.
   */
  contextPath?: string;
}

/**
 * This token allows to configure a module configuration. It is possible to
 * provide multiple configurations for different modules, for example one for
 * querying data and another one for mutations.
 */
export const MODULE_CONFIGS = new InjectionToken<readonly ModuleConfig[]>(
  '[@vuestra/core/http] Module Configs'
);

/**
 * @deprecated Use API_GATEWAY and MODULE_CONFIGS instead to configure the URLs
 * for the API and batches modules.
 */
export const API_URL = new InjectionToken<string>(
  '[@vuestra/core/http] API URL'
);

/**
 * @deprecated Use API_GATEWAY and MODULE_CONFIGS instead to configure the URLs
 * for the API and batches modules.
 */
export const BATCHES_URL = new InjectionToken<string>(
  '[@vuestra/core/http] Batches URL'
);

@Injectable()
export class HttpConfiguration {
  private _apiUrl = '';
  private _batchesUrl = '';

  private readonly API_GATEWAY = inject(API_GATEWAY, {
    optional: true,
  });
  private readonly MODULE_CONFIGS = inject(MODULE_CONFIGS, {
    optional: true,
  });
  private readonly API_URL = inject(API_URL, {
    optional: true,
  });
  private readonly BATCHES_URL = inject(BATCHES_URL, {
    optional: true,
  });

  private readonly modules: Record<string, ModuleConfig> = this.MODULE_CONFIGS
    ? this.MODULE_CONFIGS.reduce(
        (acc, config) => {
          acc[config.moduleName] = config;
          return acc;
        },
        {} as Record<string, ModuleConfig>
      )
    : {};

  constructor() {
    this._apiUrl = this.API_URL ?? '';
    this._batchesUrl = this.BATCHES_URL ?? '';
  }

  getModuleContext(moduleName: string): string {
    const module = this.modules[moduleName];
    return module?.contextPath || module?.moduleName || '';
  }

  getUrl(moduleName: string): string {
    const module = this.modules[moduleName];
    return this.removeTrailingSlash(
      module?.url ||
        `${this.API_GATEWAY ?? ''}/${this.getModuleContext(moduleName)}`
    );
  }

  private removeTrailingSlash(url: string): string {
    return url.endsWith('/') ? url.slice(0, -1) : url;
  }

  get apiUrl() {
    return this._apiUrl;
  }

  get batchesUrl() {
    return this._batchesUrl;
  }

  /**
   * @returns the configured module configurations
   */
  get moduleConfigs(): readonly ModuleConfig[] {
    return this.MODULE_CONFIGS ?? [];
  }
}
