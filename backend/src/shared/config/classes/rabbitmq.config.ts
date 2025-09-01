import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class RabbitMQConfig {
  @IsString()
  @IsNotEmpty()
  @Matches(/^amqps?:\/\//, { message: 'URL must start with amqp:// or amqps://' })
  url: string;

  @IsString()
  @IsNotEmpty()
  queue: string;
}