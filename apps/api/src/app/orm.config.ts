import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { environment } from '../environments/environment';

export const ormConfig: TypeOrmModuleOptions = {
  ...environment.db,
  type: 'mysql',
  autoLoadEntities: true,
};
