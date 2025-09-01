import { Module } from '@nestjs/common';
import { GithubService } from './github.service';
import { GITHUB_API_SERVICE } from '../../api-data';

@Module({
  providers: [
    {
      provide: GITHUB_API_SERVICE,
      useClass: GithubService,
    },
  ],
  exports: [GITHUB_API_SERVICE],
})
export class GithubModule {}