import { SerializeOptions } from '@nestjsx/crud';
import { IssueDtoImpl } from './issue.dto';

export { IssueDtoImpl };
export const serialize: SerializeOptions = {
  get: IssueDtoImpl,
  getMany: IssueDtoImpl,
  create: IssueDtoImpl,
  createMany: IssueDtoImpl,
  update: IssueDtoImpl,
  replace: IssueDtoImpl,
  delete: IssueDtoImpl,
};
