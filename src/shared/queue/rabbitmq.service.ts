import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';
import { RabbitMQConfig } from '../config/classes';

@Injectable()
export class RabbitMQService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQService.name);
  private connection: amqp.Connection;
  private channel: amqp.Channel;
  private rabbitConfig: RabbitMQConfig;

  constructor(private configService: ConfigService) {
    this.rabbitConfig = this.configService.get<RabbitMQConfig>('rabbitmq');
  }

  async onModuleInit() {
    try {
      this.connection = await amqp.connect(this.rabbitConfig.url);
      this.channel = await this.connection.createChannel();
      
      await this.channel.assertQueue(this.rabbitConfig.queue, {
        durable: true,
      });

      this.logger.log(`Connected to RabbitMQ: ${this.rabbitConfig.url}`);
      this.logger.log(`Queue asserted: ${this.rabbitConfig.queue}`);
    } catch (error) {
      this.logger.error('Failed to connect to RabbitMQ:', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    try {
      if (this.channel) {
        await this.channel.close();
      }
      if (this.connection) {
        await this.connection.close();
      }
      this.logger.log('RabbitMQ connection closed');
    } catch (error) {
      this.logger.error('Error closing RabbitMQ connection:', error);
    }
  }

  async publish(message: any): Promise<boolean> {
    try {
      const buffer = Buffer.from(JSON.stringify(message));
      return this.channel.sendToQueue(this.rabbitConfig.queue, buffer, {
        persistent: true,
      });
    } catch (error) {
      this.logger.error('Failed to publish message:', error);
      throw error;
    }
  }

  async consume(processor: (message: any) => Promise<void>): Promise<void> {
    try {
      await this.channel.consume(
        this.rabbitConfig.queue,
        async (msg) => {
          if (msg) {
            try {
              const content = JSON.parse(msg.content.toString());
              this.logger.debug(`Processing message: ${JSON.stringify(content)}`);
              
              await processor(content);
              
              this.channel.ack(msg);
              this.logger.debug('Message processed successfully');
            } catch (error) {
              this.logger.error('Error processing message:', error);
              this.channel.nack(msg, false, false); // Don't requeue failed messages
            }
          }
        },
        { noAck: false }
      );
      
      this.logger.log(`Started consuming messages from queue: ${this.rabbitConfig.queue}`);
    } catch (error) {
      this.logger.error('Failed to start consuming messages:', error);
      throw error;
    }
  }
}