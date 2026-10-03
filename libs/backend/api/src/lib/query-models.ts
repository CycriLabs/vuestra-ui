export interface ApiErrorDetailDto {
  errorCode: string;
  detail: string;
  source: Record<string, string> | string;
  value: unknown;
}

export interface ApiErrorDto {
  statusCode: number;
  reasonPhrase: string;
  family: string;
  errorCode: string;
  message: string;
  details: ApiErrorDetailDto[];
}
