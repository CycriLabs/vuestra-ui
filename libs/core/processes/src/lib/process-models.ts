// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
export interface ProcessRequestMetadataDTO {
  // unused at the moment
}

export interface ProcessRequestDto<T> {
  data: T;
  metadata: ProcessRequestMetadataDTO;
}

export interface ProcessResponseMetadataDTO {
  processId: string;
  processName: string;
  processStartTime: string;
}

export interface ProcessResponseDto<T> {
  data: T;
  metadata: ProcessResponseMetadataDTO;
}
