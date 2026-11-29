import './i18n/index.js';
import { Module } from '@nestjs/common';
import { PlatformModule } from '../../app/platform/platform_module.js';
import { PrismaModule } from '../../app/prisma/prisma_module.js';
import { ProjectApplication } from './application/project_application.js';
import { IProjectRepository } from './domain/i_infra/repositories/i_project_repository.js';
import { PrismaProjectRepository } from './infra/persistence/prisma_project_repository.js';
import { ProjectController } from './presentation/project_controller.js';
import { ProjectSnapshotParser } from './presentation/parsers/project_snapshot_parser.js';

@Module({
  imports: [PrismaModule, PlatformModule],
  controllers: [ProjectController],
  providers: [
    ProjectApplication,
    ProjectSnapshotParser,
    { provide: IProjectRepository, useClass: PrismaProjectRepository },
  ],
})
export class ProjectModule {}
