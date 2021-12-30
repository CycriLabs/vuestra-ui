import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { Repository } from 'typeorm';
import { Issue } from './issue.entity';

@Injectable()
export class IssuesService extends TypeOrmCrudService<Issue> {
  constructor(@InjectRepository(Issue) repo: Repository<Issue>) {
    super(repo);
  }
}
