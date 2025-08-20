import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ListProjectsDto } from './dto/list-projects.dto';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectsController {
  constructor(private service: ProjectsService) {}

  @ApiOperation({ summary: 'List all projects with optional filters' })
  @Get()
  list(@Query() query: ListProjectsDto) {
    return this.service.list(query);
  }

  @ApiOperation({ summary: 'Get project details by ID' })
  @Get(':id')
  get(@Param('id') id: string) {
    return this.service.get(Number(id));
  }

  @ApiOperation({ summary: 'Create a new project (CLIENT only)' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CLIENT')
  @Post()
  create(@CurrentUser() user: any, @Body() dto: CreateProjectDto) {
    return this.service.create(user.userId, dto);
  }

  @ApiOperation({ summary: 'Update a project (CLIENT only, owner)' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CLIENT')
  @Patch(':id')
  update(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.service.update(user.userId, Number(id), dto);
  }

  @ApiOperation({ summary: 'Delete a project (CLIENT only, owner)' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CLIENT')
  @Delete(':id')
  remove(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.remove(user.userId, Number(id));
  }

  @ApiOperation({ summary: 'Open a project (DRAFT → OPEN, CLIENT only)' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CLIENT')
  @Post(':id/open')
  open(@CurrentUser() user: any, @Param('id') id: string) {
    return this.service.open(user.userId, Number(id));
  }

  @ApiOperation({ summary: 'Close a project (OPEN → CLOSED, CLIENT or ADMIN)' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CLIENT', 'ADMIN')
  @Post(':id/close')
  close(@CurrentUser() user: any, @Param('id') id: string) {
    const asAdmin = user.role === 'ADMIN';
    return this.service.close(user.userId, Number(id), asAdmin);
  }
}
