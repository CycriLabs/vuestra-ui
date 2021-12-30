import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Crud } from '@nestjsx/crud';
import { dto } from './dto';
import { IssuesService } from './issues.service';
import { serialize } from './response';
import { IssueDtoImpl } from './response/issue.dto';

@ApiTags('issues')
@Crud({
  model: {
    type: IssueDtoImpl,
  },
  dto,
  serialize,
  query: {
    join: {
      creator: {},
    },
  },
})
@Controller('issues')
export class IssuesController {
  constructor(public readonly service: IssuesService) {}
}
