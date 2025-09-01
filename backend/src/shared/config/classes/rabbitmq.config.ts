import { IsString, IsUrl, IsNotEmpty } from 'class-validator';

export class RabbitMQConfig {
  @IsUrl({
    protocols: ['amqp', 'amqps'],
    require_protocol: true,
  })
  url: string;

  @IsString()
  @IsNotEmpty()
  queue: string;
}