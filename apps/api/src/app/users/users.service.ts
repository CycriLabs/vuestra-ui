import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@rewiko/crud-typeorm';
import * as fs from 'fs';
import { Repository } from 'typeorm';
import { AVATARS_DIR } from './user-constants';
import { User } from './user.entity';

@Injectable()
export class UsersService extends TypeOrmCrudService<User> {
  private readonly logger = new Logger(UsersService.name);

  constructor(@InjectRepository(User) repo: Repository<User>) {
    super(repo);
  }

  async getUser(id: number): Promise<User | undefined> {
    return await this.repo.findOne({
      where: [{ id }],
    });
  }

  async getUserByName(name: string): Promise<User | undefined> {
    return await this.repo.findOne({
      where: [{ name }],
    });
  }

  async create(user: Partial<User>): Promise<User> {
    return await this.repo.save(user);
  }

  async updateAvatar(id: number, avatar: string): Promise<User | undefined> {
    await this.repo.update(id, { avatar });
    return this.getUser(id);
  }

  async removeAvatarAsset(user: User): Promise<void> {
    if (user.avatar) {
      fs.unlink(`${AVATARS_DIR}/${user.avatar}`, err => this.logger.error(err));
    }
  }
}
