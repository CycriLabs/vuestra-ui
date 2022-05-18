import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { environment } from '../environments/environment';
import { AuthModule } from './auth/auth.module';
import { LdapAuthStrategy } from './auth/strategies/ldap-auth-strategy';
import { DatabaseLogger } from './database-logger';
import { IssuesModule } from './issues/issues.module';
import { ormConfig } from './orm.config';
import { ProjectsModule } from './projects/projects.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        ...ormConfig,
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
