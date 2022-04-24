import { DtoOptions } from '@rewiko/crud';
import { CreateIssueDtoImpl } from './create-issue.dto';
import { UpdateIssueDtoImpl } from './update-issue.dto';

export const dto: DtoOptions = {
  create: CreateIssueDtoImpl,
  replace: CreateIssueDtoImpl,
  update: UpdateIssueDtoImpl,
};
