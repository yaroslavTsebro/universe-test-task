import { Module } from '@nestjs/common';
import { GithubService } from './github.service';
import { IGithubApiService } from '../../api-data';

@Module({
  providers: [
    {
      provide: IGithubApiService,
      useClass: GithubService,
    },
  ],
  exports: [IGithubApiService],
})
export class GithubModule {}