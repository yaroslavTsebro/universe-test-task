import { Injectable, Logger } from '@nestjs/common';
import { IQueueService, FetchGithubDataTask } from '../api-data';
import { RabbitMQService } from './rabbitmq.service';

@Injectable()
export class QueueService extends IQueueService<FetchGithubDataTask> {
  private readonly logger = new Logger(QueueService.name);

  constructor(private readonly rabbitmqService: RabbitMQService) {
    super();
  }

  async addTask(task: FetchGithubDataTask): Promise<void> {
    return this.addGithubFetchTask(task);
  }

  async addGithubFetchTask(task: FetchGithubDataTask): Promise<void> {
    this.logger.log(`Adding GitHub fetch task for project ${task.projectId}`);
    
    const message = {
      type: 'fetch_github_data',
      data: task,
    };
    
    await this.rabbitmqService.publish(message);
  }
}