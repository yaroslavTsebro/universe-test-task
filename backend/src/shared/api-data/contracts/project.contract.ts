import { Project, User } from '../../db/entities';

export abstract class IProjectService {
  abstract create(repoPath: string, user: User): Promise<Project>;
  abstract findAll(user: User): Promise<Project[]>;
  abstract findOne(id: string, user: User): Promise<Project>;
  abstract refresh(id: string, user: User): Promise<Project>;
  abstract remove(id: string, user: User): Promise<void>;
}