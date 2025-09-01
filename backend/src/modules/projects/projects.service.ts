import { Injectable, NotFoundException, Inject } from '@nestjs/common';
import { Project, ProjectStatus, User } from '../../shared/db/entities';
import { IProjectService, IQueueService, FetchGithubDataTask } from '../../shared/api-data';
import { ProjectRepository } from '../../shared/db/repositories';

@Injectable()
export class ProjectsService extends IProjectService {
  constructor(
    private readonly projectRepository: ProjectRepository,
    @Inject(IQueueService<FetchGithubDataTask>)
    private readonly queueService: IQueueService<FetchGithubDataTask>,
  ) {
    super();
  }

  async create(repoPath: string, user: User): Promise<Project> {
    const [owner, name] = repoPath.split('/');
    
    const savedProject = await this.projectRepository.create({
      owner,
      name,
      url: `https://github.com/${repoPath}`,
      userId: user.id,
      status: ProjectStatus.PENDING,
      user,
    });
    
    await this.queueService.addTask({
      projectId: savedProject.id,
      repoPath,
    });

    return savedProject;
  }

  async findAll(user: User): Promise<Project[]> {
    return this.projectRepository.findByUserId(user.id);
  }

  async findOne(id: string, user: User): Promise<Project> {
    const project = await this.projectRepository.findById(id);

    if (!project || project.userId !== user.id) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async refresh(id: string, user: User): Promise<Project> {
    const project = await this.findOne(id, user);
    
    await this.projectRepository.update(project.id, {
      status: ProjectStatus.PENDING,
      errorMessage: null,
    });
    
    await this.queueService.addTask({
      projectId: project.id,
      repoPath: `${project.owner}/${project.name}`,
    });

    return await this.findOne(id, user);
  }

  async remove(id: string, user: User): Promise<void> {
    const project = await this.findOne(id, user);
    await this.projectRepository.delete(project.id);
  }
}