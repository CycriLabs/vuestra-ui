import { HttpHeaders, HttpParams } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import {
  HeaderParameter,
  ParameterCodec,
  PathParameter,
  QueryParameter,
} from './parameters';

describe('ParameterCodec', () => {
  let codec: ParameterCodec;

  beforeEach(() => {
    codec = new ParameterCodec();
  });

  describe('encodeKey', () => {
    it('should encode special characters in keys', () => {
      expect(codec.encodeKey('key with spaces')).toBe('key%20with%20spaces');
      expect(codec.encodeKey('key+plus')).toBe('key%2Bplus');
      expect(codec.encodeKey('key&ampersand')).toBe('key%26ampersand');
    });

    it('should handle simple keys without changes', () => {
      expect(codec.encodeKey('simpleKey')).toBe('simpleKey');
    });
  });

  describe('encodeValue', () => {
    it('should encode special characters in values', () => {
      expect(codec.encodeValue('value with spaces')).toBe(
        'value%20with%20spaces'
      );
      expect(codec.encodeValue('value+plus')).toBe('value%2Bplus');
      expect(codec.encodeValue('value&ampersand')).toBe('value%26ampersand');
    });

    it('should correctly handle plus signs', () => {
      expect(codec.encodeValue('test+value')).toBe('test%2Bvalue');
    });

    it('should handle simple values without changes', () => {
      expect(codec.encodeValue('simpleValue')).toBe('simpleValue');
    });
  });

  describe('decodeKey', () => {
    it('should decode encoded keys', () => {
      expect(codec.decodeKey('key%20with%20spaces')).toBe('key with spaces');
      expect(codec.decodeKey('key%2Bplus')).toBe('key+plus');
      expect(codec.decodeKey('key%26ampersand')).toBe('key&ampersand');
    });
  });

  describe('decodeValue', () => {
    it('should decode encoded values', () => {
      expect(codec.decodeValue('value%20with%20spaces')).toBe(
        'value with spaces'
      );
      expect(codec.decodeValue('value%2Bplus')).toBe('value+plus');
      expect(codec.decodeValue('value%26ampersand')).toBe('value&ampersand');
    });
  });
});

describe('PathParameter', () => {
  describe('simple style (default)', () => {
    it('should replace simple path parameter', () => {
      const param = new PathParameter('id', '123');
      const path = param.append('/users/{id}');
      expect(path).toBe('/users/123');
    });

    it('should handle array values without explode', () => {
      const param = new PathParameter('ids', ['1', '2', '3']);
      const path = param.append('/users/{ids}');
      expect(path).toBe('/users/1,2,3');
    });

    it('should handle array values with explode', () => {
      const param = new PathParameter('ids', ['1', '2', '3'], {
        explode: true,
      });
      const path = param.append('/users/{ids}');
      expect(path).toBe('/users/1,2,3');
    });

    it('should handle object values without explode', () => {
      const param = new PathParameter('filter', {
        role: 'admin',
        active: 'true',
      });
      const path = param.append('/users/{filter}');
      expect(path).toBe('/users/role,admin,active,true');
    });

    it('should handle object values with explode', () => {
      const param = new PathParameter(
        'filter',
        { role: 'admin', active: 'true' },
        {
          explode: true,
        }
      );
      const path = param.append('/users/{filter}');
      expect(path).toBe('/users/role=admin,active=true');
    });

    it('should handle null values', () => {
      const param = new PathParameter('id', null);
      const path = param.append('/users/{id}');
      expect(path).toBe('/users/');
    });

    it('should handle undefined values', () => {
      const param = new PathParameter('id', undefined);
      const path = param.append('/users/{id}');
      expect(path).toBe('/users/');
    });

    it('should encode special characters', () => {
      const param = new PathParameter('name', 'John Doe');
      const path = param.append('/users/{name}');
      expect(path).toBe('/users/John%20Doe');
    });

    it('should skip encoding when skipEncode is true', () => {
      const param = new PathParameter('url', 'http://example.com/path', {
        skipEncode: true,
      });
      const path = param.append('/proxy/{url}');
      expect(path).toBe('/proxy/http://example.com/path');
    });
  });

  describe('label style', () => {
    it('should prefix with dot for simple values', () => {
      const param = new PathParameter('id', '123', { style: 'label' });
      const path = param.append('/users/{id}');
      expect(path).toBe('/users/.123');
    });

    it('should handle array values without explode', () => {
      const param = new PathParameter('ids', ['1', '2', '3'], {
        style: 'label',
      });
      const path = param.append('/users/{ids}');
      expect(path).toBe('/users/.1,2,3');
    });

    it('should handle array values with explode', () => {
      const param = new PathParameter('ids', ['1', '2', '3'], {
        style: 'label',
        explode: true,
      });
      const path = param.append('/users/{ids}');
      expect(path).toBe('/users/.1.2.3');
    });

    it('should handle object values without explode', () => {
      const param = new PathParameter(
        'filter',
        { role: 'admin', active: 'true' },
        {
          style: 'label',
        }
      );
      const path = param.append('/users/{filter}');
      expect(path).toBe('/users/.role,admin,active,true');
    });

    it('should handle object values with explode', () => {
      const param = new PathParameter(
        'filter',
        { role: 'admin', active: 'true' },
        {
          style: 'label',
          explode: true,
        }
      );
      const path = param.append('/users/{filter}');
      expect(path).toBe('/users/.role=admin.active=true');
    });
  });

  describe('matrix style', () => {
    it('should prefix with semicolon and name for simple values', () => {
      const param = new PathParameter('id', '123', { style: 'matrix' });
      const path = param.append('/users/{id}');
      expect(path).toBe('/users/;id=123');
    });

    it('should handle array values without explode', () => {
      const param = new PathParameter('ids', ['1', '2', '3'], {
        style: 'matrix',
      });
      const path = param.append('/users/{ids}');
      expect(path).toBe('/users/;ids=1,2,3');
    });

    it('should handle array values with explode', () => {
      const param = new PathParameter('ids', ['1', '2', '3'], {
        style: 'matrix',
        explode: true,
      });
      const path = param.append('/users/{ids}');
      expect(path).toBe('/users/;ids=1;ids=2;ids=3');
    });

    it('should handle object values without explode', () => {
      const param = new PathParameter(
        'filter',
        { role: 'admin', active: 'true' },
        {
          style: 'matrix',
        }
      );
      const path = param.append('/users/{filter}');
      expect(path).toBe('/users/;filter=role,admin,active,true');
    });

    it('should handle object values with explode', () => {
      const param = new PathParameter(
        'filter',
        { role: 'admin', active: 'true' },
        {
          style: 'matrix',
          explode: true,
        }
      );
      const path = param.append('/users/{filter}');
      expect(path).toBe('/users/;role=admin;active=true');
    });
  });

  describe('nested separators in values', () => {
    it('should handle commas in array values', () => {
      const param = new PathParameter('tags', ['a,b', 'c,d']);
      const path = param.append('/items/{tags}');
      // Commas within values are treated as separators, not escaped
      expect(path).toBe('/items/a,b,c,d');
    });

    it('should handle dots in label style array values', () => {
      const param = new PathParameter('tags', ['a.b', 'c.d'], {
        style: 'label',
        explode: true,
      });
      const path = param.append('/items/{tags}');
      // Dots within values are not escaped in label style with explode
      expect(path).toBe('/items/.a.b.c.d');
    });

    it('should handle semicolons in matrix style values', () => {
      const param = new PathParameter('tags', ['a;b', 'c;d'], {
        style: 'matrix',
        explode: true,
      });
      const path = param.append('/items/{tags}');
      // Semicolons within values are not escaped in matrix style with explode
      expect(path).toBe('/items/;tags=a;b;tags=c;d');
    });
  });
});

describe('QueryParameter', () => {
  describe('form style (default)', () => {
    it('should append simple query parameter', () => {
      const param = new QueryParameter('id', '123');
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('id')).toBe('123');
    });

    it('should handle array values with explode (default)', () => {
      const param = new QueryParameter('ids', ['1', '2', '3']);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.getAll('ids')).toEqual(['1', '2', '3']);
    });

    it('should handle array values without explode', () => {
      const param = new QueryParameter('ids', ['1', '2', '3'], {
        explode: false,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('ids')).toBe('1,2,3');
    });

    it('should filter out null values from arrays', () => {
      const param = new QueryParameter('ids', ['1', null, '3', undefined]);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.getAll('ids')).toEqual(['1', '3']);
    });

    it('should not append empty arrays', () => {
      const param = new QueryParameter('ids', []);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.has('ids')).toBe(false);
    });

    it('should not append arrays with only null values', () => {
      const param = new QueryParameter('ids', [null, undefined]);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.has('ids')).toBe(false);
    });

    it('should handle object values with explode', () => {
      const param = new QueryParameter('filter', {
        role: 'admin',
        active: 'true',
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('role')).toBe('admin');
      expect(params.get('active')).toBe('true');
    });

    it('should handle object values without explode', () => {
      const param = new QueryParameter(
        'filter',
        { role: 'admin', active: 'true' },
        {
          explode: false,
        }
      );
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('filter')).toBe('role,admin,active,true');
    });

    it('should skip null object properties', () => {
      const param = new QueryParameter('filter', {
        role: 'admin',
        active: null,
        archived: undefined,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('role')).toBe('admin');
      expect(params.has('active')).toBe(false);
      expect(params.has('archived')).toBe(false);
    });

    it('should handle null values', () => {
      const param = new QueryParameter('id', null);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.has('id')).toBe(false);
    });

    it('should handle undefined values', () => {
      const param = new QueryParameter('id', undefined);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.has('id')).toBe(false);
    });

    it('should handle boolean values', () => {
      const param = new QueryParameter('active', true);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('active')).toBe('true');
    });

    it('should handle number values', () => {
      const param = new QueryParameter('count', 42);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('count')).toBe('42');
    });

    it('should handle zero values', () => {
      const param = new QueryParameter('count', 0);
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('count')).toBe('0');
    });

    it('should handle empty string values', () => {
      const param = new QueryParameter('name', '');
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('name')).toBe('');
    });
  });

  describe('spaceDelimited style', () => {
    it('should use space separator for arrays', () => {
      const param = new QueryParameter('ids', ['1', '2', '3'], {
        style: 'spaceDelimited',
        explode: false,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('ids')).toBe('1 2 3');
    });

    it('should still explode when requested', () => {
      const param = new QueryParameter('ids', ['1', '2', '3'], {
        style: 'spaceDelimited',
        explode: true,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.getAll('ids')).toEqual(['1', '2', '3']);
    });
  });

  describe('pipeDelimited style', () => {
    it('should use pipe separator for arrays', () => {
      const param = new QueryParameter('ids', ['1', '2', '3'], {
        style: 'pipeDelimited',
        explode: false,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('ids')).toBe('1|2|3');
    });

    it('should still explode when requested', () => {
      const param = new QueryParameter('ids', ['1', '2', '3'], {
        style: 'pipeDelimited',
        explode: true,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.getAll('ids')).toEqual(['1', '2', '3']);
    });
  });

  describe('deepObject style', () => {
    it('should use bracket notation for object properties', () => {
      const param = new QueryParameter(
        'filter',
        { role: 'admin', active: 'true' },
        {
          style: 'deepObject',
        }
      );
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('filter[role]')).toBe('admin');
      expect(params.get('filter[active]')).toBe('true');
    });

    it('should skip null and undefined properties', () => {
      const param = new QueryParameter(
        'filter',
        { role: 'admin', active: null, archived: undefined },
        {
          style: 'deepObject',
        }
      );
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('filter[role]')).toBe('admin');
      expect(params.has('filter[active]')).toBe(false);
      expect(params.has('filter[archived]')).toBe(false);
    });
  });

  describe('nested separators in values', () => {
    it('should escape commas in array values', () => {
      const param = new QueryParameter('tags', ['a,b', 'c,d'], {
        explode: false,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('tags')).toBe('a%2Cb,c%2Cd');
    });

    it('should escape spaces in spaceDelimited values', () => {
      const param = new QueryParameter('tags', ['a b', 'c d'], {
        style: 'spaceDelimited',
        explode: false,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('tags')).toBe('a%20b c%20d');
    });

    it('should escape pipes in pipeDelimited values', () => {
      const param = new QueryParameter('tags', ['a|b', 'c|d'], {
        style: 'pipeDelimited',
        explode: false,
      });
      let params = new HttpParams();
      params = param.append(params);
      expect(params.get('tags')).toBe('a%7Cb|c%7Cd');
    });
  });
});

describe('HeaderParameter', () => {
  describe('simple style (default)', () => {
    it('should append simple header parameter', () => {
      const param = new HeaderParameter('X-API-Key', 'secret123');
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.get('X-API-Key')).toBe('secret123');
    });

    it('should handle array values', () => {
      const param = new HeaderParameter('X-Tags', ['tag1', 'tag2', 'tag3']);
      let headers = new HttpHeaders();
      headers = param.append(headers);
      // Each array value is appended separately
      expect(headers.getAll('X-Tags')).toEqual(['tag1', 'tag2', 'tag3']);
    });

    it('should handle object values without explode', () => {
      const param = new HeaderParameter('X-Filter', {
        role: 'admin',
        active: 'true',
      });
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.get('X-Filter')).toBe('role,admin,active,true');
    });

    it('should handle object values with explode', () => {
      const param = new HeaderParameter(
        'X-Filter',
        { role: 'admin', active: 'true' },
        {
          explode: true,
        }
      );
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.get('X-Filter')).toBe('role=admin,active=true');
    });

    it('should not append null values', () => {
      const param = new HeaderParameter('X-Optional', null);
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.has('X-Optional')).toBe(false);
    });

    it('should not append undefined values', () => {
      const param = new HeaderParameter('X-Optional', undefined);
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.has('X-Optional')).toBe(false);
    });

    it('should handle boolean values', () => {
      const param = new HeaderParameter('X-Enabled', true);
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.get('X-Enabled')).toBe('true');
    });

    it('should handle number values', () => {
      const param = new HeaderParameter('X-Count', 42);
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.get('X-Count')).toBe('42');
    });

    it('should handle empty string values', () => {
      const param = new HeaderParameter('X-Empty', '');
      let headers = new HttpHeaders();
      headers = param.append(headers);
      expect(headers.get('X-Empty')).toBe('');
    });
  });

  describe('nested separators in values', () => {
    it('should handle commas in array values', () => {
      const param = new HeaderParameter('X-Tags', ['a,b', 'c,d']);
      let headers = new HttpHeaders();
      headers = param.append(headers);
      // Each value is appended separately, commas within values are preserved
      expect(headers.getAll('X-Tags')).toEqual(['a,b', 'c,d']);
    });

    it('should handle commas in object values', () => {
      const param = new HeaderParameter('X-Filter', {
        key: 'a,b',
        value: 'c,d',
      });
      let headers = new HttpHeaders();
      headers = param.append(headers);
      // Commas within values are escaped to differentiate from separators
      expect(headers.get('X-Filter')).toBe('key,a%2Cb,value,c%2Cd');
    });
  });
});
