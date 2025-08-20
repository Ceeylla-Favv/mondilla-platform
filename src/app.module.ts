import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { ApplicationsModule } from './applications/applications.module';

@Module({
  imports: [PrismaModule, AuthModule, ProjectsModule, ApplicationsModule],
})
export class AppModule {}
