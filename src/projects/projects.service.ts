import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ListProjectsDto } from './dto/list-projects.dto';
import { ProjectStatus } from '@prisma/client';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateProjectDto) {
    if (dto.budgetMin > dto.budgetMax) throw new BadRequestException('budgetMin > budgetMax');
    return this.prisma.project.create({ data: { clientId: userId, ...dto, status: ProjectStatus.DRAFT } });
  }

  async list(query: ListProjectsDto) {
    const { page = 1, pageSize = 10, q, status, budgetMin, budgetMax } = query;
    const take = Math.min(pageSize, 100);
    const skip = (page - 1) * take;

    const where: any = {
      ...(status ? { status } : { status: { in: ['OPEN', 'CLOSED'] } }),
      ...(typeof budgetMin === 'number' ? { budgetMin: { gte: budgetMin } } : {}),
      ...(typeof budgetMax === 'number' ? { budgetMax: { lte: budgetMax } } : {}),
      ...(q ? { OR: [{ title: { contains: q, mode: 'insensitive' } }, { description: { contains: q, mode: 'insensitive' } }] } : {}),
    };

    const [total, items] = await Promise.all([
      this.prisma.project.count({ where }),
      this.prisma.project.findMany({
        where,
        take,
        skip,
        orderBy: { createdAt: 'desc' },
        include: { client: { select: { id: true, name: true } } },
      }),
    ]);

    return { total, page, pageSize: take, items };
  }

  async get(id: number) {
    const project = await this.prisma.project.findUnique({ where: { id }, include: { client: true } });
    if (!project) throw new NotFoundException();
    return project;
  }

  async update(userId: number, id: number, dto: UpdateProjectDto) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException();
    if (project.clientId !== userId) throw new ForbiddenException();
    if (dto.budgetMin !== undefined && dto.budgetMax !== undefined && dto.budgetMin > dto.budgetMax)
      throw new BadRequestException('budgetMin > budgetMax');
    return this.prisma.project.update({ where: { id }, data: dto });
  }

  async remove(userId: number, id: number) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException();
    if (project.clientId !== userId) throw new ForbiddenException();
    await this.prisma.project.delete({ where: { id } });
    return { success: true };
  }

  async open(userId: number, id: number) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException();
    if (project.clientId !== userId) throw new ForbiddenException();
    if (project.status !== ProjectStatus.DRAFT) throw new BadRequestException('InvalidTransition');
    return this.prisma.project.update({ where: { id }, data: { status: ProjectStatus.OPEN } });
  }

  async close(userId: number, id: number, asAdmin = false) {
    const project = await this.prisma.project.findUnique({ where: { id } });
    if (!project) throw new NotFoundException();
    const isOwner = project.clientId === userId;
    if (!isOwner && !asAdmin) throw new ForbiddenException();
    if (project.status !== ProjectStatus.OPEN) throw new BadRequestException('InvalidTransition');
    return this.prisma.project.update({ where: { id }, data: { status: ProjectStatus.CLOSED } });
  }
}
