import { Controller, Get, Post, Body, Param, Delete, Put, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto, ApiResponse as ApiResponseType } from '../../shared/api-data';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '../../shared/db/entities';

@ApiTags('projects')
@Controller('projects')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @ApiOperation({ 
    summary: 'Add new GitHub project',
    description: 'Add a new GitHub repository to track. Data will be fetched in background.'
  })
  @ApiBody({ 
    type: CreateProjectDto,
    description: 'GitHub repository path in format "owner/repo"'
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Project added successfully',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 201 },
        message: { type: 'string', example: 'Project added successfully. GitHub data will be fetched in background.' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            owner: { type: 'string', example: 'facebook' },
            name: { type: 'string', example: 'react' },
            url: { type: 'string', example: 'https://github.com/facebook/react' },
            status: { type: 'string', enum: ['pending', 'fetching', 'success', 'failed'], example: 'pending' },
            stars: { type: 'number', example: 0 },
            forks: { type: 'number', example: 0 },
            openIssues: { type: 'number', example: 0 },
            createdAt: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid repository path format',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { type: 'array', items: { type: 'string' } },
        error: { type: 'string', example: 'Bad Request' }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - JWT token required'
  })
  async create(@Body() createProjectDto: CreateProjectDto, @CurrentUser() user: User): Promise<ApiResponseType<any>> {
    const project = await this.projectsService.create(createProjectDto.repoPath, user);
    return {
      statusCode: HttpStatus.CREATED,
      message: 'Project added successfully. GitHub data will be fetched in background.',
      data: project,
    };
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all user projects',
    description: 'Retrieve all GitHub projects for the authenticated user'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Projects retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 200 },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'uuid-string' },
              owner: { type: 'string', example: 'facebook' },
              name: { type: 'string', example: 'react' },
              url: { type: 'string', example: 'https://github.com/facebook/react' },
              status: { type: 'string', enum: ['pending', 'fetching', 'success', 'failed'], example: 'success' },
              stars: { type: 'number', example: 42000 },
              forks: { type: 'number', example: 8500 },
              openIssues: { type: 'number', example: 120 },
              githubCreatedAt: { type: 'number', example: 1234567890 },
              lastFetchedAt: { type: 'string', format: 'date-time' },
              createdAt: { type: 'string', format: 'date-time' },
              updatedAt: { type: 'string', format: 'date-time' }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - JWT token required'
  })
  async findAll(@CurrentUser() user: User): Promise<ApiResponseType<any>> {
    const projects = await this.projectsService.findAll(user);
    return {
      statusCode: HttpStatus.OK,
      data: projects,
    };
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get project by ID',
    description: 'Retrieve a specific project by its ID'
  })
  @ApiParam({ 
    name: 'id', 
    type: 'string', 
    description: 'Project UUID',
    example: 'uuid-string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Project retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 200 },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            owner: { type: 'string', example: 'facebook' },
            name: { type: 'string', example: 'react' },
            url: { type: 'string', example: 'https://github.com/facebook/react' },
            status: { type: 'string', enum: ['pending', 'fetching', 'success', 'failed'], example: 'success' },
            stars: { type: 'number', example: 42000 },
            forks: { type: 'number', example: 8500 },
            openIssues: { type: 'number', example: 120 },
            githubCreatedAt: { type: 'number', example: 1234567890 },
            lastFetchedAt: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Project not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'Project not found' }
      }
    }
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - JWT token required'
  })
  async findOne(@Param('id') id: string, @CurrentUser() user: User): Promise<ApiResponseType<any>> {
    const project = await this.projectsService.findOne(id, user);
    return {
      statusCode: HttpStatus.OK,
      data: project,
    };
  }

  @Put(':id/refresh')
  @ApiOperation({ 
    summary: 'Refresh project data',
    description: 'Trigger a refresh of project data from GitHub API'
  })
  @ApiParam({ 
    name: 'id', 
    type: 'string', 
    description: 'Project UUID',
    example: 'uuid-string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Project refresh queued successfully',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 200 },
        message: { type: 'string', example: 'Project refresh queued. Data will be updated shortly.' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'uuid-string' },
            status: { type: 'string', enum: ['pending', 'fetching', 'success', 'failed'], example: 'pending' }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Project not found'
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - JWT token required'
  })
  async refresh(@Param('id') id: string, @CurrentUser() user: User): Promise<ApiResponseType<any>> {
    const project = await this.projectsService.refresh(id, user);
    return {
      statusCode: HttpStatus.OK,
      message: 'Project refresh queued. Data will be updated shortly.',
      data: project,
    };
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Delete project',
    description: 'Remove a project from tracking'
  })
  @ApiParam({ 
    name: 'id', 
    type: 'string', 
    description: 'Project UUID',
    example: 'uuid-string'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Project deleted successfully',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 200 },
        message: { type: 'string', example: 'Project deleted successfully' }
      }
    }
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Project not found'
  })
  @ApiResponse({ 
    status: 401, 
    description: 'Unauthorized - JWT token required'
  })
  async remove(@Param('id') id: string, @CurrentUser() user: User): Promise<ApiResponseType<any>> {
    await this.projectsService.remove(id, user);
    return {
      statusCode: HttpStatus.OK,
      message: 'Project deleted successfully',
    };
  }
}