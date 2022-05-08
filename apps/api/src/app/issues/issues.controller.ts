import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  Crud,
  CrudAuth,
  CrudController,
  CrudRequest,
  Override,
  ParsedBody,
  ParsedRequest,
} from '@rewiko/crud';
import { JWTGuard } from '../auth/jwt.guard';
import { User } from '../users/user.entity';
import { dto } from './dto';
import { Issue } from './issue.entity';
import { IssuesService } from './issues.service';
import { serialize } from './response';

@ApiTags('issues')
@Crud({
  model: {
    type: Issue,
  },
  dto,
  serialize,
  query: {
    join: {
      assignee: {},
      creator: {},
      project: {},
    },
  },
})
@CrudAuth({
  property: 'user',
  persist: (user: User) => ({
    creator: user,
  }),
})
@Controller('issues')
export class IssuesController implements CrudController<Issue> {
  constructor(public readonly service: IssuesService) {}

  get base(): CrudController<Issue> {
    return this;
  }

  @Override()
  @UseGuards(JWTGuard)
  createOne(@ParsedRequest() req: CrudRequest, @ParsedBody() body: Issue) {
    return this.base.createOneBase?.(req, body);
  }
}
