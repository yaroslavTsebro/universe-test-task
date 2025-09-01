import { IsString, IsInt, Min, Max, IsBoolean, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class DatabaseConfig {
  @IsString()
  host: string;

  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @Max(65535)
  port: number;

  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsString()
  name: string;

  @Transform(({ value }) => value !== 'production')
  @IsBoolean()
  synchronize: boolean;

  @Transform(({ value }) => value === 'true')
  @IsBoolean()
  @IsOptional()
  logging: boolean = false;
}