import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { environment } from '../environments/environment';
import { AuthModule } from './auth/auth.module';
import { LdapAuthStrategy } from './auth/strategies/ldap-auth-strategy';
import { DatabaseLogger } from './database-logger';
import { IssuesModule } from './issues/issues.module';
import { createOrmConfig } from './orm.config';
import { ProjectsModule } from './projects/projects.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...createOrmConfig(configService),
        logger: new DatabaseLogger(),
      }),
    }),
    AuthModule.register({
      strategy: new LdapAuthStrategy({
        ...environment.ldap,
      }),
    }),
    UsersModule,
    ProjectsModule,
    IssuesModule,
  ],
})
export class AppModule {}
