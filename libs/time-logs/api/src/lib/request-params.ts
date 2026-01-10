import { CollectionRequestDto } from '@eam-js/core/http';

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
