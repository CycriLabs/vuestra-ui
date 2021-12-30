import { DtoOptions } from '@nestjsx/crud';
import { CreateIssueDto } from './create-issue.dto';
import { UpdateIssueDto } from './update-issue.dto';

export const dto: DtoOptions = {
  create: CreateIssueDto,
  replace: CreateIssueDto,
  update: UpdateIssueDto,
};
