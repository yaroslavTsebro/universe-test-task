import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { RabbitMQService } from '../queue/rabbitmq.service';
import { GithubFetchJob } from './github-fetch.job';

@Injectable()
export class MessageProcessorService implements OnModuleInit {
  private readonly logger = new Logger(MessageProcessorService.name);

  constructor(
    private readonly rabbitmqService: RabbitMQService,
    private readonly githubFetchJob: GithubFetchJob,
  ) {}

  async onModuleInit() {
    await this.startProcessing();
  }

  private async startProcessing() {
    this.logger.log('Starting message processing...');
    
    await this.rabbitmqService.consume(async (message) => {
      try {
        this.logger.debug(`Received message: ${JSON.stringify(message)}`);
        
        switch (message.type) {
          case 'fetch_github_data':
            await this.githubFetchJob.processTask(message.data);
            break;
          default:
            this.logger.warn(`Unknown message type: ${message.type}`);
        }
      } catch (error) {
        this.logger.error('Error processing message:', error);
        throw error; // Let RabbitMQ handle retry logic
      }
    });
  }
}