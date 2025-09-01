import { Type } from 'class-transformer';
import { ValidateNested, IsObject } from 'class-validator';
import { AppConfig } from './app.config';
import { DatabaseConfig } from './database.config';
import { JWTConfig } from './jwt.config';
import { GitHubConfig } from './github.config';
import { RabbitMQConfig } from './rabbitmq.config';
import { SecurityConfig } from './security.config';

export class MainConfig {
  @ValidateNested()
  @Type(() => AppConfig)
  @IsObject()
  app: AppConfig;

  @ValidateNested()
  @Type(() => DatabaseConfig)
  @IsObject()
  database: DatabaseConfig;

  @ValidateNested()
  @Type(() => JWTConfig)
  @IsObject()
  jwt: JWTConfig;

  @ValidateNested()
  @Type(() => GitHubConfig)
  @IsObject()
  github: GitHubConfig;

  @ValidateNested()
  @Type(() => RabbitMQConfig)
  @IsObject()
  rabbitmq: RabbitMQConfig;

  @ValidateNested()
  @Type(() => SecurityConfig)
  @IsObject()
  security: SecurityConfig;
}