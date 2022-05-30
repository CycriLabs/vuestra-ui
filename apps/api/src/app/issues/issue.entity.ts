import { IssuePriority, IssueType } from '@eam-js/issues/api';
import { CrudValidationGroups } from '@rewiko/crud';
import { IsDefined, IsIn, IsOptional, IsString, Length } from 'class-validator';
import { Column, Entity, ManyToOne } from 'typeorm';
import { BaseEntity } from '../base-entity';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';

const { CREATE, UPDATE } = CrudValidationGroups;

@Entity('issues')
export class Issue extends BaseEntity {
  @IsOptional({ groups: [UPDATE] })
  @IsDefined({ groups: [CREATE] })
  @IsString({ always: true })
  @Length(2, 100, { always: true })
  @Column({ type: 'varchar', length: 100, nullable: false })
  title?: string;

  @IsOptional({ always: true })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @IsOptional({ groups: [UPDATE] })
  @IsDefined({ groups: [CREATE] })
  @IsIn(Object.values(IssueType))
  @Column({ type: 'varchar', nullable: false })
  type?: IssueType;

  @IsOptional({ groups: [CREATE, UPDATE] })
  @IsIn(Object.values(IssuePriority))
  @Column({ type: 'varchar', nullable: false })
  priority?: IssuePriority;

  @IsOptional({ groups: [CREATE, UPDATE] })
  @Column({ type: 'timestamp', nullable: true })
  startDate?: Date;

  @IsOptional({ groups: [CREATE, UPDATE] })
  @Column({ type: 'timestamp', nullable: true })
  dueDate?: Date;

  @IsDefined({ groups: [CREATE] })
  @ManyToOne(() => Project)
  project?: Project;

  @ManyToOne(() => User)
  creator?: User;

  @ManyToOne(() => User)
  assignee?: User;
}
