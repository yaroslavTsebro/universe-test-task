import { IsString, IsInt, Min, Max, IsIn, IsIP, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';

export class AppConfig {
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1000)
  @Max(65535)
  port: number;

  @IsString()
  @IsOptional()
  @IsIP('4', { message: 'Host must be a valid IPv4 address' })
  host: string = '0.0.0.0';

  @IsString()
  @IsIn(['development', 'production', 'test'])
  environment: string;
}