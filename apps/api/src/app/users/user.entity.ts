import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../base-entity';

@Entity()
export class User extends BaseEntity {
  @Column({ length: 20 })
  @Index()
  name!: string;
}
