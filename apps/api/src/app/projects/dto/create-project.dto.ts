import { CreateProjectDto, ProjectType } from '@eam-js/projects/api';
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayContains,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateProjectDtoImpl implements CreateProjectDto {
  @ApiProperty({ type: 'string' })
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  description!: string;

  @ApiProperty({ type: 'enum' })
  @ArrayContains(Object.values(ProjectType))
  type!: ProjectType;

  @ApiProperty({ type: 'boolean' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
