import { CollectionRequestDto } from '@vuestra/backend/api';

export interface TimeLogRequestParamsDto extends CollectionRequestDto {
  user?: string;
  businessIdentifier?: string;
  businessType?: string;
  businessModule?: string;
  startTime?: string;
  endTime?: string;
}

export type TimeLogEntitySummaryRequestParamsDto = Pick<
  TimeLogRequestParamsDto,
  | 'businessIdentifier'
  | 'businessType'
  | 'businessModule'
  | 'startTime'
  | 'endTime'
>;
