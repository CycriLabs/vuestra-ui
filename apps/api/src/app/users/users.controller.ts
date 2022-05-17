import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  Crud,
  CrudController,
  CrudRequest,
  Override,
  ParsedBody,
  ParsedRequest,
} from '@rewiko/crud';
import { JWTGuard } from '../auth/jwt.guard';
import { IsOwnEntityGuard } from './is-own-entity.guard';
import { serialize } from './response';
import { UserDtoImpl } from './response/user.dto';
import { User } from './user.entity';
import { UsersService } from './users.service';

@ApiTags('users')
@Crud({
  model: {
    type: UserDtoImpl,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'updateOneBase'],
  },
  serialize,
})
@Controller('users')
export class UsersController implements CrudController<User> {
  constructor(public readonly service: UsersService) {}

  get base(): CrudController<User> {
    return this;
  }

  @Override()
  @UseGuards(JWTGuard, IsOwnEntityGuard)
  updateOne(@ParsedRequest() req: CrudRequest, @ParsedBody() body: User) {
    return this.base.updateOneBase?.(req, body);
  }
}
