import { ApiError, ApiErrorDetail, HttpErrorMapper } from '@vuestra/core/http';
import { ProcessErrorResponseDto } from './process-models';
import { ApiErrorDetailDto, ApiErrorDto } from './query-models';

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isProcessErrorResponse(
  body: unknown
): body is ProcessErrorResponseDto {
  return (
    isObject(body) &&
    isObject(body['data']) &&
    typeof body['data']['code'] === 'string' &&
    'metadata' in body
  );
}

export function isApiErrorDto(body: unknown): body is ApiErrorDto {
  return (
    isObject(body) &&
    (typeof body['message'] === 'string' || Array.isArray(body['details']))
  );
}

function toDetail(dto: ApiErrorDetailDto): ApiErrorDetail {
  return {
    code: dto.errorCode,
    message: dto.detail,
    source: dto.source,
    value: dto.value,
  };
}

/**
 * Maps error responses of process endpoints ({@link ProcessErrorResponseDto}).
 */
export const processErrorMapper: HttpErrorMapper = response => {
  if (!isProcessErrorResponse(response.error)) {
    return undefined;
  }
  const { code, message, details = [] } = response.error.data;
  return new ApiError(message, response.status, details.map(toDetail), code, {
    cause: response,
  });
};

/**
 * Maps error responses of query endpoints ({@link ApiErrorDto}).
 *
 * @param options.technical include error family and code in the message
 */
export function createQueryErrorMapper(
  options: { technical?: boolean } = {}
): HttpErrorMapper {
  const technical = options.technical ?? true;
  return response => {
    if (!isApiErrorDto(response.error)) {
      return undefined;
    }
    const error = response.error;
    const details = Array.isArray(error.details) ? error.details : [];
    return new ApiError(
      queryErrorMessage(error, details, response.statusText, technical),
      response.status,
      details.map(toDetail),
      error.errorCode,
      { cause: response }
    );
  };
}

function queryErrorMessage(
  error: ApiErrorDto,
  details: ApiErrorDetailDto[],
  statusText: string,
  technical: boolean
): string {
  if (details.length === 1 && details[0]) {
    return details[0].detail;
  }
  if (details.length > 1) {
    return 'An error occurred. Please check the details.';
  }
  if (!error.message) {
    return `The server returned code ${error.errorCode} with message "${statusText}".`;
  }
  // messages without a code are written for the user
  if (technical && error.errorCode) {
    return `(${error.family}) ${error.errorCode} - ${error.message}`;
  }
  const matches = /Exception: (.*)$/.exec(error.message);
  return matches?.[1] ?? error.message;
}

export const queryErrorMapper = createQueryErrorMapper();
