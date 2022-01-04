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
} from '@nestjsx/crud';
import { JWTGuard } from '../auth/jwt.guard';
import { User } from '../users/user.entity';
import { dto } from './dto';
import { Project } from './project.entity';
import { ProjectsService } from './projects.service';
import { serialize } from './response';

@ApiTags('projects')
@Crud({
  model: {
    type: Project,
  },
  dto,
  serialize,
  query: {
    join: {
      creator: {},
    },
  },
})
@CrudAuth({
  property: 'user',
  persist: (user: User) => ({
    creator: user,
  }),
})
@Controller('projects')
export class ProjectsController implements CrudController<Project> {
  constructor(public readonly service: ProjectsService) {}

  get base(): CrudController<Project> {
    return this;
  }

  @Override()
  @UseGuards(JWTGuard)
  createOne(@ParsedRequest() req: CrudRequest, @ParsedBody() body: Project) {
    return this.base.createOneBase?.(req, body);
  }
}
