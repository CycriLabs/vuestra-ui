import { ApiErrorDetailDto } from './query-models';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
export interface ProcessRequestMetadataDto {
  // unused at the moment
}

export interface ProcessRequestDto<T> {
  data: T;
  metadata: ProcessRequestMetadataDto;
}

export interface ProcessResponseMetadataDto {
  /**
   * The ID of the executed process.
   */
  processId: string;
  /**
   * The name of the executed process.
   */
  processName: string;
  /**
   * The ID of the executed process instance.
   */
  processInstanceId: string;
  /**
   * The process' (initial) start time.
   */
  processStartTime: string;
}

export interface ProcessResponseDto<T> {
  data: T;
  metadata: ProcessResponseMetadataDto;
}

export interface ProcessErrorDto {
  /**
   * The BPMN error code, e.g. {@code VALIDATION_ERROR}.
   */
  code: string;
  /**
   * General error message.
   */
  message: string;
  /**
   * Additional structured details on the error, e.g. constraint violations.
   */
  details?: ApiErrorDetailDto[];
}

export interface ProcessErrorResponseDto {
  data: ProcessErrorDto;
  metadata: ProcessResponseMetadataDto;
}
