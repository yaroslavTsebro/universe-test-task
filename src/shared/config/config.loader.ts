import { plainToClass, transform } from 'class-transformer';
import { validateSync } from 'class-validator';
import { MainConfig } from './classes/main.config';

export function loadConfiguration(): MainConfig {
  const rawConfig = {
    app: {
      port: process.env.PORT || '3000',
      host: process.env.HOST || '0.0.0.0',
      environment: process.env.NODE_ENV || 'development',
    },
    database: {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || '5432',
      username: process.env.DB_USERNAME || 'postgres',
      password: process.env.DB_PASSWORD || 'password',
      name: process.env.DB_NAME || 'github_crm',
      synchronize: process.env.NODE_ENV || 'development',
      logging: process.env.DB_LOGGING || 'false',
    },
    jwt: {
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    },
    github: {
      apiUrl: process.env.GITHUB_API_URL || 'https://api.github.com',
      token: process.env.GITHUB_API_TOKEN,
    },
    rabbitmq: {
      url: process.env.RABBITMQ_URL || 'amqp://user:password@localhost:5672',
      queue: process.env.RABBITMQ_QUEUE || 'github_tasks',
    },
    security: {
      argon2MemoryCost: process.env.ARGON2_MEMORY_COST || '65536', // 2^16
      argon2TimeCost: process.env.ARGON2_TIME_COST || '3',
      argon2Parallelism: process.env.ARGON2_PARALLELISM || '1',
    },
  };

  const config = plainToClass(MainConfig, rawConfig, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(config, {
    skipMissingProperties: false,
    whitelist: true,
    forbidNonWhitelisted: true,
  });

  if (errors.length > 0) {
    const errorMessages = errors
      .map((error) => {
        const constraints = error.constraints 
          ? Object.values(error.constraints).join(', ')
          : 'Unknown validation error';
        return `${error.property}: ${constraints}`;
      })
      .join('\n');
    
    throw new Error(`Configuration validation failed:\n${errorMessages}`);
  }

  return config;
}