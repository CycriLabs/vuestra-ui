import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  AddEmployeeDto,
  EmployeeDto,
  EmployeesRequestParamDto,
  OrganizationsApi,
  UpdateEmploymentDto,
} from '@vuestra/persons/api';
import { map, Observable } from 'rxjs';

export const EMPLOYEES_KEYS = {
  all: () => ['employees'] as const,
  organization: (organizationId: string) =>
    [...EMPLOYEES_KEYS.all(), organizationId] as const,
  list: (organizationId: string, filter?: EmployeesRequestParamDto) =>
    [...EMPLOYEES_KEYS.organization(organizationId), 'list', filter] as const,
};

/**
 * Employees of an organization of the current person. Changes need the role admin or owner;
 * granting or revoking the role owner by others than owners answers 403, changes of the last
 * owner 400.
 */
@Service()
export class EmployeesApiService {
  private readonly rb = inject(RequestBuilder);

  list(
    organizationId: string,
    filter?: EmployeesRequestParamDto
  ): Observable<CollectionDto<EmployeeDto>> {
    return this.rb.get<CollectionDto<EmployeeDto>>(
      OrganizationsApi.QUERY_EMPLOYEES,
      { path: { id: organizationId }, query: filter }
    );
  }

  add(
    organizationId: string,
    payload: ProcessRequestDto<AddEmployeeDto>
  ): Observable<EmployeeDto> {
    return this.rb
      .post<
        ProcessResponseDto<EmployeeDto>,
        ProcessRequestDto<AddEmployeeDto>
      >(OrganizationsApi.COMMAND_EMPLOYEES, { value: payload }, { path: { id: organizationId } })
      .pipe(map(response => response.data));
  }

  update(
    organizationId: string,
    employmentId: string,
    payload: ProcessRequestDto<UpdateEmploymentDto>
  ): Observable<EmployeeDto> {
    return this.rb
      .put<
        ProcessResponseDto<EmployeeDto>,
        ProcessRequestDto<UpdateEmploymentDto>
      >(OrganizationsApi.COMMAND_EMPLOYEE, { value: payload }, { path: { id: organizationId, employmentId } })
      .pipe(map(response => response.data));
  }

  remove(organizationId: string, employmentId: string): Observable<void> {
    return this.rb.delete<void>(OrganizationsApi.COMMAND_EMPLOYEE, {
      path: { id: organizationId, employmentId },
    });
  }
}
