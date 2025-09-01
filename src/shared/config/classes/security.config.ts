import { IsInt, Min, Max } from 'class-validator';
import { Transform } from 'class-transformer';

export class SecurityConfig {
  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1024) // минимум 1KB
  @Max(2 ** 20) // максимум 1GB
  argon2MemoryCost: number = 2 ** 16; // 64MB

  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @Max(10)
  argon2TimeCost: number = 3;

  @Transform(({ value }) => parseInt(value, 10))
  @IsInt()
  @Min(1)
  @Max(4)
  argon2Parallelism: number = 1;
}