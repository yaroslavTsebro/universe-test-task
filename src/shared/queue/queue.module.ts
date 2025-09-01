import { Module } from '@nestjs/common';
import { QueueService } from './queue.service';
import { RabbitMQService } from './rabbitmq.service';
import { IQueueService, FetchGithubDataTask } from '../api-data';

@Module({
  providers: [
    RabbitMQService,
    {
      provide: IQueueService<FetchGithubDataTask>,
      useClass: QueueService,
    },
  ],
  exports: [IQueueService<FetchGithubDataTask>, RabbitMQService],
})
export class QueueModule {}