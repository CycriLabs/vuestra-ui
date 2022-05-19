import { IsOptional } from 'class-validator';
import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../base-entity';

@Entity()
export class User extends BaseEntity {
  @Column({ length: 20 })
  @Index()
  name!: string;

  @IsOptional({ always: true })
  @Column({ nullable: true, length: 40 })
  fullName?: string;

  @IsOptional({ always: true })
  @Column({ nullable: true, length: 40 })
  location?: string;

  @IsOptional({ always: true })
  @Column({ nullable: true, length: 50 })
  avatar?: string;
}
