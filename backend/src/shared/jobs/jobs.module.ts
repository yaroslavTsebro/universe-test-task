import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GithubFetchJob } from './github-fetch.job';
import { MessageProcessorService } from './message-processor.service';
import { Project } from '../db/entities';
import { GithubModule } from '../external-api/github/github.module';
import { QueueModule } from '../queue/queue.module';
import { IJobProcessor, FetchGithubDataTask } from '../api-data';
import { ProjectsModule } from 'src/modules/projects/projects.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Project]),
    GithubModule,
    QueueModule,
    ProjectsModule,
  ],
  providers: [
    {
      provide: IJobProcessor<FetchGithubDataTask>,
      useClass: GithubFetchJob,
    },
    GithubFetchJob,
    MessageProcessorService,
  ],
  exports: [IJobProcessor<FetchGithubDataTask>, GithubFetchJob, MessageProcessorService],
})
export class JobsModule {}