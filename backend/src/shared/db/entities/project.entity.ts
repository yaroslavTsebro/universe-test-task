import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum ProjectStatus {
  PENDING = 'pending',
  FETCHING = 'fetching',
  SUCCESS = 'success',
  FAILED = 'failed',
}

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  owner: string;

  @Column()
  name: string;

  @Column()
  url: string;

  @Column({ default: 0 })
  stars: number;

  @Column({ default: 0 })
  forks: number;

  @Column({ default: 0 })
  openIssues: number;

  @Column({ type: 'bigint', nullable: true })
  githubCreatedAt: number;

  @Column({ type: 'enum', enum: ProjectStatus, default: ProjectStatus.PENDING })
  status: ProjectStatus;

  @Column({ nullable: true })
  errorMessage: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, user => user.projects)
  @JoinColumn({ name: 'userId' })
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastFetchedAt: Date;
}