import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { Project, User } from '../../shared/db/entities';
import { QueueModule } from '../../shared/queue/queue.module';
import { AuthModule } from '../auth/auth.module';
import { IProjectService } from '../../shared/api-data';
import { ProjectRepository } from '../../shared/db/repositories';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project, User]),
    QueueModule,
    AuthModule,
  ],
  controllers: [ProjectsController],
  providers: [
    {
      provide: IProjectService,
      useClass: ProjectsService,
    },
    ProjectsService,
    ProjectRepository,
  ],
  exports: [IProjectService, ProjectsService, ProjectRepository],
})
export class ProjectsModule {}