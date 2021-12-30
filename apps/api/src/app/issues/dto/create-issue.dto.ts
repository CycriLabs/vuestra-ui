import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class CreateIssueDto {
  @ApiProperty({ type: 'string' })
  @IsString()
  @MaxLength(100)
  title!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  description!: string;
}
