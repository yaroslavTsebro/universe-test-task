import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { UsersModule } from './modules/users/users.module';
import { QueueModule } from './shared/queue/queue.module';
import { JobsModule } from './shared/jobs/jobs.module';
import { GithubModule } from './shared/external-api/github/github.module';
import { ConfigModule } from './shared/config/config.module';
import { DatabaseModule } from './shared/db/database.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    AuthModule,
    ProjectsModule,
    UsersModule,
    QueueModule,
    JobsModule,
    GithubModule,
  ],
})
export class AppModule {}