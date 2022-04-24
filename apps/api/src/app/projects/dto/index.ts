import { DtoOptions } from '@rewiko/crud';
import { CreateProjectDtoImpl } from './create-project.dto';
import { UpdateProjectDtoImpl } from './update-project.dto';

export const dto: DtoOptions = {
  create: CreateProjectDtoImpl,
  replace: CreateProjectDtoImpl,
  update: UpdateProjectDtoImpl,
};
