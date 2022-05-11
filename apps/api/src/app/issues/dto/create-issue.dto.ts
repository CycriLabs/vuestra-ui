import { CreateIssueDto, IssueType } from '@eam-js/issues/api';
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayContains,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateIssueDtoImpl implements CreateIssueDto {
  @ApiProperty({ type: 'string' })
  @IsString()
  @MaxLength(100)
  title!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ type: 'object' })
  project!: { id: number };

  @ApiProperty({ type: 'enum' })
  @ArrayContains(Object.values(IssueType))
  type!: IssueType;
}
