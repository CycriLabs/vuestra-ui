import { IssueType } from '@eam-js/issues/api';
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayContains,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateIssueDtoImpl {
  @ApiProperty({ type: 'string' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ type: 'enum' })
  @ArrayContains(Object.values(IssueType))
  @IsOptional()
  type?: IssueType;
}
