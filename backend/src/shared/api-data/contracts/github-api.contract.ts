import { GithubRepositoryRequest, GithubRepositoryResponse } from '../dto/github.dto';
import { IExternalApiService } from './external-api.contract';

export const GITHUB_API_SERVICE = Symbol('GITHUB_API_SERVICE');

export abstract class IGithubApiService extends IExternalApiService<GithubRepositoryRequest, GithubRepositoryResponse> {
  abstract getRepositoryData(owner: string, repo: string): Promise<GithubRepositoryResponse>;
}