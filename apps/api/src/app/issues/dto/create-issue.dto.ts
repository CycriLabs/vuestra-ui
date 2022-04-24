import { CreateIssueDto } from '@eam-js/issues/api';
import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class CreateIssueDtoImpl implements CreateIssueDto {
  @ApiProperty({ type: 'string' })
  @IsString()
  @MaxLength(100)
  title!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  description!: string;

  @ApiProperty({ type: 'object' })
  project!: { id: number };
}
