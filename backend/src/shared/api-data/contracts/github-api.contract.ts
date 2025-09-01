import { GithubRepositoryRequest, GithubRepositoryResponse } from '../dto/github.dto';
import { IExternalApiService } from './external-api.contract';

export abstract class IGithubApiService extends IExternalApiService<GithubRepositoryRequest, GithubRepositoryResponse> {
  abstract getRepositoryData(owner: string, repo: string): Promise<GithubRepositoryResponse>;
}