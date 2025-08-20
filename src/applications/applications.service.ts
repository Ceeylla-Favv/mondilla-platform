import { Injectable, NotFoundException, BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async applyToProject(freelancerId: number, projectId: number, coverLetter: string, bidAmount?: number) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException();
    if (project.status !== 'OPEN') throw new BadRequestException('ProjectNotOpen');
    if (project.clientId === freelancerId) throw new BadRequestException('CannotApplyToOwnProject');

    
    const existing = await this.prisma.application.findUnique({
      where: { projectId_freelancerId: { projectId, freelancerId } },
    });
    if (existing) throw new ConflictException('AlreadyApplied');

    return this.prisma.application.create({
      data: { projectId, freelancerId, coverLetter, bidAmount },
      include: { project: true },
    });
  }

  async listForProject(userId: number, projectId: number, isAdmin = false) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) throw new NotFoundException();
    const isOwner = project.clientId === userId;
    if (!isOwner && !isAdmin) throw new ForbiddenException();
    return this.prisma.application.findMany({
      where: { projectId },
      orderBy: { createdAt: 'desc' },
      include: { freelancer: { select: { id: true, name: true } } },
    });
  }

  async listMyApplications(freelancerId: number) {
    return this.prisma.application.findMany({
      where: { freelancerId },
      include: { project: { select: { id: true, title: true, status: true, clientId: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
