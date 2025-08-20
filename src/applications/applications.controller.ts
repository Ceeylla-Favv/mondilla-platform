import { Controller, Post, Body, Param, UseGuards, Get } from '@nestjs/common';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('applications')
@ApiBearerAuth()
@Controller()
export class ApplicationsController {
  constructor(private service: ApplicationsService) {}

  @ApiOperation({ summary: 'Apply to an OPEN project (FREELANCER only)' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('FREELANCER')
  @Post('projects/:id/applications')
  apply(
    @CurrentUser() user: any,
    @Param('id') id: string,
    @Body() dto: CreateApplicationDto,
  ) {
    return this.service.applyToProject(user.userId, Number(id), dto.coverLetter, dto.bidAmount);
  }

  @ApiOperation({ summary: 'List all applications for a project (CLIENT or ADMIN)' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CLIENT', 'ADMIN')
  @Get('projects/:id/applications')
  listForProject(@CurrentUser() user: any, @Param('id') id: string) {
    const isAdmin = user.role === 'ADMIN';
    return this.service.listForProject(user.userId, Number(id), isAdmin);
  }

  @ApiOperation({ summary: 'List all applications submitted by the current FREELANCER' })
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('FREELANCER')
  @Get('me/applications')
  me(@CurrentUser() user: any) {
    return this.service.listMyApplications(user.userId);
  }
}
