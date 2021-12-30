import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateIssueDto {
  @ApiProperty({ type: 'string' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @IsOptional()
  description?: string;
}
