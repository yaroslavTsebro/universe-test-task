import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project, ProjectStatus } from '../entities/project.entity';

@Injectable()
export class ProjectRepository {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  async create(projectData: Partial<Project>): Promise<Project> {
    const project = this.projectRepository.create(projectData);
    return this.projectRepository.save(project);
  }

  async findById(id: string): Promise<Project | null> {
    return this.projectRepository.findOne({ 
      where: { id },
      relations: ['user']
    });
  }

  async findByUserId(userId: string): Promise<Project[]> {
    return this.projectRepository.find({ 
      where: { user: { id: userId } },
      relations: ['user']
    });
  }

  async findByGithubUrl(url: string): Promise<Project | null> {
    return this.projectRepository.findOne({ 
      where: { url },
      relations: ['user']
    });
  }

  async update(id: string, updateData: Partial<Project>): Promise<Project> {
    await this.projectRepository.update(id, updateData);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.projectRepository.delete(id);
  }

  async findAll(): Promise<Project[]> {
    return this.projectRepository.find({ relations: ['user'] });
  }

  async findByStatus(status: ProjectStatus): Promise<Project[]> {
    return this.projectRepository.find({ 
      where: { status },
      relations: ['user']
    });
  }

  async exists(id: string): Promise<boolean> {
    const count = await this.projectRepository.count({ where: { id } });
    return count > 0;
  }

  async count(): Promise<number> {
    return this.projectRepository.count();
  }

  async findWithPagination(skip: number, take: number): Promise<[Project[], number]> {
    return this.projectRepository.findAndCount({
      skip,
      take,
      relations: ['user'],
      order: { updatedAt: 'DESC' }
    });
  }
}