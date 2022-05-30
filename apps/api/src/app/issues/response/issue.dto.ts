import { IssueDto, IssuePriority, IssueType } from '@eam-js/issues/api';
import { ApiProperty } from '@nestjs/swagger';

export class IssueDtoImpl implements Partial<IssueDto> {
  @ApiProperty()
  readonly id?: number;

  @ApiProperty()
  readonly title?: string;

  @ApiProperty()
  readonly description?: string;

  @ApiProperty()
  readonly type?: IssueType;

  @ApiProperty()
  readonly priority?: IssuePriority;
}
