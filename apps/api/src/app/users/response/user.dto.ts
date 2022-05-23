import { UserDto } from '@eam-js/users/api';
import { ApiProperty } from '@nestjs/swagger';
import { MaxLength } from 'class-validator';

export class UserDtoImpl implements Partial<UserDto> {
  @ApiProperty()
  readonly id!: number;

  @ApiProperty()
  readonly name!: string;

  @ApiProperty()
  @MaxLength(40)
  readonly fullName?: string;

  @ApiProperty()
  @MaxLength(40)
  readonly location?: string;

  @ApiProperty()
  readonly avatar?: string;
}
