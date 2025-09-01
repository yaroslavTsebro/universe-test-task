import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProjectDto {
  @ApiProperty({
    description: 'GitHub repository path in format "owner/repository"',
    example: 'facebook/react',
    pattern: '^[\\w.-]+/[\\w.-]+$'
  })
  @IsString()
  @Matches(/^[\w.-]+\/[\w.-]+$/, { message: 'Repository path must be in format "owner/repo"' })
  repoPath: string;
}