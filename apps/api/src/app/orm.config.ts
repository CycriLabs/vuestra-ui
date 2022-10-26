import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export function createOrmConfig(
  configService: ConfigService
): TypeOrmModuleOptions {
  const envConfig = {
    host: configService.get<string>('DB_HOST'),
    port: configService.get<number>('DB_PORT'),
    username: configService.get<string>('DB_USER'),
    password: configService.get<string>('DB_PASS'),
    database: 'db',
  };
  return {
    ...envConfig,
    type: 'postgres',
    synchronize: true,
    autoLoadEntities: true,
  };
}
