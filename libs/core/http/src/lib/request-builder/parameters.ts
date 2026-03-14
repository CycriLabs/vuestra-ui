import {
  HttpHeaders,
  HttpParameterCodec,
  HttpParams,
} from '@angular/common/http';

/**
 * Custom parameter codec to correctly handle the plus sign in parameter
 * values. See https://github.com/angular/angular/issues/18261
 */
export class ParameterCodec implements HttpParameterCodec {
  encodeKey(key: string): string {
    return encodeURIComponent(key);
  }

  encodeValue(value: string): string {
    return encodeURIComponent(value);
  }

  decodeKey(key: string): string {
    return decodeURIComponent(key);
  }

  decodeValue(value: string): string {
    return decodeURIComponent(value);
  }
}

/**
 * Common styles:
 * - 'simple': Comma-separated values (default for path/header parameters)
 * - 'form': Ampersand-separated values (default for query parameters)
 * - 'matrix': Semicolon-prefixed parameters (path parameters only)
 * - 'label': Dot-prefixed parameters (path parameters only)
 * - 'spaceDelimited': Space-separated values (query parameters only)
 * - 'pipeDelimited': Pipe-separated values (query parameters only)
 * - 'deepObject': Nested object notation (query parameters only)
 */
type Serialization =
  | 'simple'
  | 'form'
  | 'matrix'
  | 'label'
  | 'spaceDelimited'
  | 'pipeDelimited'
  | 'deepObject';

/**
 * Options for configuring parameter serialization behavior according to OpenAPI
 * specification standards.
 */
interface ParameterOptions {
  /**
   * The serialization style for the parameter value. Determines how the
   * parameter is formatted in the request.
   */
  style?: Serialization;
  /**
   * Whether to use exploded serialization for arrays and objects.
   * When true, generates separate parameters for each value.
   * When false, generates a single parameter with multiple values.
   *
   * Example for array `[1, 2, 3]` with name 'id':
   * - explode: true  → `id=1&id=2&id=3`
   * - explode: false → `id=1,2,3`
   *
   * Defaults vary by parameter type (query: true, path/header: false).
   */
  explode?: boolean;
  /**
   * Whether to skip URL encoding for the parameter value.
   * When true, the value is used as-is without encoding.
   * Useful for path parameters that are already fully-formed URLs.
   *
   * Default: false (values are encoded)
   */
  skipEncode?: boolean;
}

/**
 * Base class for a parameter
 */
abstract class Parameter {
  constructor(
    public name: string,
    public value: any,
    public options: ParameterOptions = {},
    defaultStyle: Serialization,
    defaultExplode: boolean
  ) {
    this.options = options || {};
    if (this.options.style == null || this.options.style == undefined) {
      this.options.style = defaultStyle;
    }
    if (this.options.explode == null || this.options.explode == undefined) {
      this.options.explode = defaultExplode;
    }
  }

  serializeValue(value: any, separator = ','): string {
    if (value === null || value === undefined) {
      return '';
    } else if (value instanceof Array) {
      return value
        .map(v =>
          this.serializeValue(v)
            .split(separator)
            .join(encodeURIComponent(separator))
        )
        .join(separator);
    } else if (typeof value === 'object') {
      const array: string[] = [];
      for (const key of Object.keys(value)) {
        let propVal = value[key];
        if (propVal !== null && propVal !== undefined) {
          propVal = this.serializeValue(propVal)
            .split(separator)
            .join(encodeURIComponent(separator));
          if (this.options.explode) {
            array.push(`${key}=${propVal}`);
          } else {
            array.push(key);
            array.push(propVal);
          }
        }
      }
      return array.join(separator);
    } else {
      return String(value);
    }
  }
}

/**
 * A parameter in the operation path
 */
export class PathParameter extends Parameter {
  constructor(name: string, value: any, options: ParameterOptions = {}) {
    super(name, value, options, 'simple', false);
  }

  append(path: string): string {
    let value = this.value;
    if (value === null || value === undefined) {
      value = '';
    }
    let prefix = this.options.style === 'label' ? '.' : '';
    const fallbackPrefix = prefix === '' ? ',' : prefix;
    const separator = this.options.explode ? fallbackPrefix : ',';
    let alreadySerialized = false;
    if (this.options.style === 'matrix') {
      // The parameter name is just used as prefix, except in some cases...
      prefix = `;${this.name}=`;
      if (this.options.explode && typeof value === 'object') {
        prefix = ';';
        if (value instanceof Array) {
          // For arrays we have to repeat the name for each element
          value = value.map(v => `${this.name}=${this.serializeValue(v, ';')}`);
          value = value.join(';');
          alreadySerialized = true;
        } else {
          // For objects we have to put each the key / value pairs
          value = this.serializeValue(value, ';');
          alreadySerialized = true;
        }
      }
    }
    value =
      prefix +
      (alreadySerialized ? value : this.serializeValue(value, separator));
    // Replace both the plain variable and the corresponding variant taking in the prefix and explode into account
    path = path.replace(`{${this.name}}`, value);
    path = path.replace(
      `{${prefix}${this.name}${this.options.explode ? '*' : ''}}`,
      value
    );
    return path;
  }

  override serializeValue(value: any, separator = ','): string {
    let result =
      typeof value === 'string'
        ? this.encodeValue(value)
        : super.serializeValue(value, separator);
    result = result.replace(/%3D/g, '=');
    result = result.replace(/%3B/g, ';');
    result = result.replace(/%2C/g, ',');
    return result;
  }

  private encodeValue(value: string): string {
    return this.options.skipEncode ? value : encodeURIComponent(value);
  }
}

/**
 * A parameter in the query
 */
export class QueryParameter extends Parameter {
  constructor(name: string, value: any, options: ParameterOptions = {}) {
    super(name, value, options, 'form', true);
  }

  append(params: HttpParams): HttpParams {
    if (this.value instanceof Array) {
      // Filter out null and undefined values from the array
      const filteredValues = this.value.filter(
        v => v !== null && v !== undefined
      );

      if (filteredValues.length === 0) {
        return params;
      }

      // Array serialization
      if (this.options.explode) {
        for (const v of filteredValues) {
          params = params.append(this.name, this.serializeValue(v));
        }
      } else {
        const pipeSeparated =
          this.options.style === 'pipeDelimited' ? '|' : ',';
        const separator =
          this.options.style === 'spaceDelimited' ? ' ' : pipeSeparated;
        return params.append(
          this.name,
          this.serializeValue(filteredValues, separator)
        );
      }
    } else if (this.value !== null && typeof this.value === 'object') {
      // Object serialization
      if (this.options.style === 'deepObject') {
        // Append a parameter for each key, in the form `name[key]`
        for (const key of Object.keys(this.value)) {
          const propVal = this.value[key];
          if (propVal !== null && propVal !== undefined) {
            params = params.append(
              `${this.name}[${key}]`,
              this.serializeValue(propVal)
            );
          }
        }
      } else if (this.options.explode) {
        // Append a parameter for each key without using the parameter name
        for (const key of Object.keys(this.value)) {
          const propVal = this.value[key];
          if (propVal !== null && propVal !== undefined) {
            params = params.append(key, this.serializeValue(propVal));
          }
        }
      } else {
        // Append a single parameter whose values are a comma-separated list of key,value,key,value...
        const array: any[] = [];
        for (const key of Object.keys(this.value)) {
          const propVal = this.value[key];
          if (propVal !== null && propVal !== undefined) {
            array.push(key);
            array.push(propVal);
          }
        }
        params = params.append(this.name, this.serializeValue(array));
      }
    } else if (this.value !== null && this.value !== undefined) {
      // Plain value
      params = params.append(this.name, this.serializeValue(this.value));
    }
    return params;
  }
}

/**
 * A parameter in the HTTP request header
 */
export class HeaderParameter extends Parameter {
  constructor(name: string, value: any, options: ParameterOptions = {}) {
    super(name, value, options, 'simple', false);
  }

  append(headers: HttpHeaders): HttpHeaders {
    if (this.value !== null && this.value !== undefined) {
      if (this.value instanceof Array) {
        for (const v of this.value) {
          headers = headers.append(this.name, this.serializeValue(v));
        }
      } else {
        headers = headers.append(this.name, this.serializeValue(this.value));
      }
    }
    return headers;
  }
}
