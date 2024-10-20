import { HttpParams } from '@angular/common/http';
import { CreateQueryParams } from './interfaces';
import {
  validateCondition,
  validateFields,
  validateJoin,
  validateNumeric,
  validateSort,
} from './request-query.validator';
import {
  QueryFields,
  QueryFilter,
  QueryFilterArr,
  QueryJoin,
  QueryJoinArr,
  QuerySort,
  QuerySortArr,
  SCondition,
} from './types';
import {
  hasValue,
  isArrayFull,
  isNil,
  isObject,
  isString,
  isUndefined,
} from './utils';

interface RequestQueryBuilderOptionsParams {
  fields?: string | string[];
  search?: string | string[];
  filter?: string | string[];
  or?: string | string[];
  join?: string | string[];
  sort?: string | string[];
  limit?: string | string[];
  offset?: string | string[];
  page?: string | string[];
  cache?: string | string[];
  includeDeleted?: string | string[];
}

interface RequestQueryBuilderOptions {
  delim?: string;
  delimStr?: string;
  paramNamesMap?: RequestQueryBuilderOptionsParams;
}

export interface QueryObject {
  [param: string]:
    | string
    | number
    | boolean
    | ReadonlyArray<string | number | boolean>;
}

const DEFAULT_OPTIONS: Required<RequestQueryBuilderOptions> = {
  delim: '||',
  delimStr: ',',
  paramNamesMap: {
    fields: ['fields', 'select'],
    search: 's',
    filter: 'filter',
    or: 'or',
    join: 'join',
    sort: '$sort',
    limit: ['limit', 'per_page'],
    offset: 'offset',
    page: 'page',
    cache: 'cache',
    includeDeleted: 'include_deleted',
  },
};

type Lookup = {
  [Property in keyof Required<RequestQueryBuilderOptionsParams>]: string;
};

export class RequestQueryBuilder {
  private _options = DEFAULT_OPTIONS;
  private _paramNames: Lookup;
  private _queryObject: QueryObject = {};

  static create(params: CreateQueryParams): RequestQueryBuilder {
    return new RequestQueryBuilder().createFromParams(params);
  }

  constructor() {
    this._paramNames = this.setParamNames();
  }

  setParamNames(): Lookup {
    return Object.keys(this._options.paramNamesMap).reduce((acc, key) => {
      const paramKey = key as keyof Required<RequestQueryBuilderOptionsParams>;
      const name = this._options.paramNamesMap[paramKey];
      acc[paramKey] = isString(name) ? (name as string) : (name![0] as string);
      return acc;
    }, {} as Lookup);
  }

  buildQuery(): string {
    if (this._queryObject[this._paramNames.search]) {
      delete this._queryObject[this._paramNames.filter];
      delete this._queryObject[this._paramNames.or];
    }

    return new HttpParams({
      fromObject: this._queryObject,
    }).toString();
  }

  setFields(fields: QueryFields): void {
    if (isArrayFull(fields)) {
      validateFields(fields);
      this._queryObject[this._paramNames.fields] = fields.join(
        this.options.delimStr
      );
    }
  }

  setSearch(s: SCondition | undefined): void {
    if (!isNil(s) && isObject(s)) {
      this._queryObject[this._paramNames.search] = JSON.stringify(s);
    }
  }

  setFilter(
    f:
      | QueryFilter
      | QueryFilterArr
      | Array<QueryFilter | QueryFilterArr>
      | undefined
  ): void {
    this.setCondition(f, 'filter');
  }

  setOr(
    f:
      | QueryFilter
      | QueryFilterArr
      | Array<QueryFilter | QueryFilterArr>
      | undefined
  ): void {
    this.setCondition(f, 'or');
  }

  setJoin(
    j: QueryJoin | QueryJoinArr | Array<QueryJoin | QueryJoinArr> | undefined
  ): void {
    if (!isNil(j)) {
      const param = this.initDefaultQueryObjectParam('join', []);
      this._queryObject[param] = [
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        ...this._queryObject[param],
        ...(Array.isArray(j) && !isString(j[0])
          ? (j as Array<QueryJoin | QueryJoinArr>).map(o => this.addJoin(o))
          : [this.addJoin(j as QueryJoin | QueryJoinArr)]),
      ];
    }
  }

  setSort(
    s: QuerySort | QuerySortArr | Array<QuerySort | QuerySortArr> | undefined
  ): void {
    if (!isNil(s)) {
      const param = this.initDefaultQueryObjectParam('sort', []);
      this._queryObject[param] = [
        ...this._queryObject[param],
        ...(Array.isArray(s) && !isString(s[0])
          ? (s as Array<QuerySort | QuerySortArr>).map(o => this.addSortBy(o))
          : [this.addSortBy(s as QuerySort | QuerySortArr)]),
      ];
    }
  }

  setLimit(value: number | undefined): void {
    this.setNumeric(value, 'limit');
  }

  setOffset(value: number | undefined): void {
    this.setNumeric(value, 'offset');
  }

  setPage(value: number | undefined): void {
    this.setNumeric(value, 'page');
  }

  setResetCache(): void {
    this.setNumeric(0, 'cache');
  }

  setIncludeDeleted(value: number | undefined): void {
    this.setNumeric(value, 'includeDeleted');
  }

  cond(
    f: QueryFilter | QueryFilterArr,
    cond: 'filter' | 'or' | 'search' = 'search'
  ): string {
    const filter = Array.isArray(f)
      ? { field: f[0], operator: f[1], value: f[2] }
      : f;
    validateCondition(filter, cond);
    const d = this.options.delim;

    return (
      filter.field +
      d +
      filter.operator +
      (hasValue(filter.value) ? d + filter.value : '')
    );
  }

  private addJoin(j: QueryJoin | QueryJoinArr): string {
    const join = Array.isArray(j) ? { field: j[0], select: j[1] } : j;
    validateJoin(join);
    const d = this.options.delim;
    const ds = this.options.delimStr;

    return (
      join.field + (isArrayFull(join.select) ? d + join.select!.join(ds) : '')
    );
  }

  private addSortBy(s: QuerySort | QuerySortArr): string {
    const sort = Array.isArray(s) ? { field: s[0], order: s[1] } : s;
    validateSort(sort);
    const ds = this.options.delimStr;

    return sort.field + ds + sort.order;
  }

  private createFromParams(params: CreateQueryParams): this {
    this.setFields(params.fields || []);
    this.setSearch(params.search);
    this.setFilter(params.filter);
    this.setOr(params.or);
    this.setJoin(params.join);
    this.setLimit(params.limit);
    this.setOffset(params.offset);
    this.setPage(params.page);
    this.setSort(params.sort);
    if (params.resetCache) {
      this.setResetCache();
    }
    this.setIncludeDeleted(params.includeDeleted);
    return this;
  }

  private initDefaultQueryObjectParam(
    paramName: keyof RequestQueryBuilderOptionsParams,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    defaults: any
  ): string {
    const param = this._paramNames[paramName];
    if (isNil(this._queryObject[param]) && !isUndefined(defaults)) {
      this._queryObject[param] = defaults;
    }
    return param;
  }

  private setCondition(
    f:
      | QueryFilter
      | QueryFilterArr
      | Array<QueryFilter | QueryFilterArr>
      | undefined,
    cond: 'filter' | 'or'
  ): void {
    if (!isNil(f)) {
      const param = this.initDefaultQueryObjectParam(cond, []);
      this._queryObject[param] = [
        ...this._queryObject[param],
        ...(Array.isArray(f) && !isString(f[0])
          ? (f as Array<QueryFilter | QueryFilterArr>).map(o =>
              this.cond(o, cond)
            )
          : [this.cond(f as QueryFilter | QueryFilterArr, cond)]),
      ];
    }
  }

  private setNumeric(
    value: number | undefined,
    cond: 'limit' | 'offset' | 'page' | 'cache' | 'includeDeleted'
  ): void {
    if (!isNil(value)) {
      validateNumeric(value!, cond);
      this._queryObject[this._paramNames[cond]] = value!;
    }
  }

  get options(): RequestQueryBuilderOptions {
    return this._options;
  }
}
