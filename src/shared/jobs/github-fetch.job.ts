import { Injectable, Logger, Inject } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project, ProjectStatus } from '../db/entities';
import { IGithubApiService, FetchGithubDataTask, IJobProcessor } from '../api-data';

@Injectable()
export class GithubFetchJob extends IJobProcessor<FetchGithubDataTask> {
  private readonly logger = new Logger(GithubFetchJob.name);

  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @Inject(IGithubApiService)
    private readonly githubService: IGithubApiService,
  ) {
    super();
  }

  async processTask(data: FetchGithubDataTask): Promise<void> {
    return this.handleGithubFetch(data);
  }

  async handleGithubFetch(data: FetchGithubDataTask) {
    this.logger.log(`Processing GitHub fetch for project ${data.projectId}`);
    
    try {
      const project = await this.projectRepository.findOne({
        where: { id: data.projectId },
      });

      if (!project) {
        this.logger.error(`Project ${data.projectId} not found`);
        return;
      }

      await this.projectRepository.update(data.projectId, {
        status: ProjectStatus.FETCHING,
        errorMessage: null,
      });

      const [owner, repo] = data.repoPath.split('/');
      const githubData = await this.githubService.getRepositoryData(owner, repo);

      await this.projectRepository.update(data.projectId, {
        owner: githubData.owner,
        name: githubData.name,
        url: githubData.html_url,
        stars: githubData.stargazers_count,
        forks: githubData.forks_count,
        openIssues: githubData.open_issues_count,
        githubCreatedAt: Math.floor(new Date(githubData.created_at).getTime() / 1000),
        status: ProjectStatus.SUCCESS,
        lastFetchedAt: new Date(),
        errorMessage: null,
      });

      this.logger.log(`Successfully updated project ${data.projectId} with GitHub data`);
    } catch (error) {
      this.logger.error(`Failed to fetch GitHub data for project ${data.projectId}:`, error.message);
      
      await this.projectRepository.update(data.projectId, {
        status: ProjectStatus.FAILED,
        errorMessage: error.message,
        lastFetchedAt: new Date(),
      });
    }
  }
}