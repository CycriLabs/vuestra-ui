import { inject } from '@angular/core';
import { HttpConfiguration } from './configuration';

/**
 * Builder class for creating API URLs with a consistent pattern.
 */
export abstract class ApiUrlBuilder {
  static readonly business = 'business';
  static readonly query = 'query';
  static readonly command = 'command';

  private readonly configuration = inject(HttpConfiguration);

  private initialized = false;
  private url = '';

  /**
   * Creates a new API URL builder.
   *
   * @param context The context for the API (e.g., 'users', 'products')
   * @throws Error if context is empty
   */
  constructor(private readonly context: string) {
    if (!context || context.trim() === '') {
      throw new Error('API context cannot be empty');
    }
  }

  /**
   * Configures the builder for a query endpoint
   */
  query(): ApiUrlBuilder {
    this.initialized = true;
    this.url = `${ApiUrlBuilder.business}/${ApiUrlBuilder.query}/${this.context}`;
    return this;
  }

  /**
   * Configures the builder for a command endpoint
   */
  command(): ApiUrlBuilder {
    this.initialized = true;
    this.url = `${ApiUrlBuilder.business}/${ApiUrlBuilder.command}/${this.context}`;
    return this;
  }

  /**
   * Appends a path segment to the URL.
   *
   * @param paths Path segment or array of segments
   */
  path(...paths: string[]): ApiUrlBuilder {
    if (typeof paths === 'string' || typeof paths === 'undefined') {
      this.url = paths ? `${this.url}/${paths}` : this.url;
    } else {
      // paths is always an array due to rest parameter
      this.url = paths.filter(Boolean).reduce((acc, p) => {
        return p ? `${acc}/${p}` : acc;
      }, this.url);
    }
    return this;
  }
  /**
   * Builds the final URL, optionally appending path segments.
   *
   * @param path Optional path segments to append before building
   * @returns The complete URL string
   */
  build(): string;
  build(...path: string[]): string;
  build(path?: string): string {
    if (!this.initialized) {
      throw new Error(
        'API URL is not initialized. Call query() or command() first.'
      );
    }

    if (path !== undefined) {
      this.path(path);
    }

    this.initialized = false; // Reset for next use

    // Normalize URL by removing duplicate slashes
    const endpoint = this.url.replace(/\/+/g, '/');
    return `${this.configuration.apiUrl}/${endpoint}`;
  }
}
