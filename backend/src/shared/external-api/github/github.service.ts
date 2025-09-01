import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { IGithubApiService, GithubRepositoryRequest, GithubRepositoryResponse } from '../../api-data';
import { GitHubConfig } from '../../config/classes';

@Injectable()
export class GithubService extends IGithubApiService {
  private readonly logger = new Logger(GithubService.name);
  private readonly apiUrl: string;
  private readonly headers: any;

  constructor(private configService: ConfigService) {
    super();
    const githubConfig = this.configService.get<GitHubConfig>('github');
    
    this.apiUrl = githubConfig.apiUrl;
    
    this.headers = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'GitHub-CRM-App',
    };

    if (githubConfig.token) {
      this.headers['Authorization'] = `token ${githubConfig.token}`;
    }
  }

  async fetchData(request: GithubRepositoryRequest): Promise<GithubRepositoryResponse> {
    return this.getRepositoryData(request.owner, request.repo);
  }

  async getRepositoryData(owner: string, repo: string): Promise<GithubRepositoryResponse> {
    this.logger.log(`Fetching repository data for ${owner}/${repo}`);
    
    try {
      const response = await axios.get(
        `${this.apiUrl}/repos/${owner}/${repo}`,
        { headers: this.headers }
      );

      return {
        owner: response.data.owner.login,
        name: response.data.name,
        html_url: response.data.html_url,
        stargazers_count: response.data.stargazers_count,
        forks_count: response.data.forks_count,
        open_issues_count: response.data.open_issues_count,
        created_at: response.data.created_at,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch repository data for ${owner}/${repo}:`, error.message);
      
      if (error.response?.status === 404) {
        throw new HttpException(
          'Repository not found',
          HttpStatus.NOT_FOUND
        );
      }

      if (error.response?.status === 403) {
        throw new HttpException(
          'GitHub API rate limit exceeded',
          HttpStatus.TOO_MANY_REQUESTS
        );
      }

      throw new HttpException(
        'Failed to fetch repository data from GitHub',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}