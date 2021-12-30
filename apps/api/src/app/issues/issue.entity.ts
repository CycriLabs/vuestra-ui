import { CrudValidationGroups } from '@nestjsx/crud';
import { IsDefined, IsOptional, IsString, MaxLength } from 'class-validator';
import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../base-entity';

const { CREATE, UPDATE } = CrudValidationGroups;

@Entity('issues')
export class Issue extends BaseEntity {
  @IsOptional({ groups: [UPDATE] })
  @IsDefined({ groups: [CREATE] })
  @IsString({ always: true })
  @MaxLength(100, { always: true })
  @Column({ type: 'varchar', length: 100, nullable: false })
  title?: string;

  @IsOptional({ always: true })
  @Column({ type: 'text', nullable: true })
  description?: string;
}
