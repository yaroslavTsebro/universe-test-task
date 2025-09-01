import { IsString, IsUrl, IsOptional, IsNotEmpty } from 'class-validator';

export class GitHubConfig {
  @IsUrl({
    protocols: ['https'],
    require_protocol: true,
  })
  apiUrl: string;

  @IsString()
  @IsOptional()
  token?: string;
}