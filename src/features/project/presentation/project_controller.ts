import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { CurrentUser } from '../../../app/auth/current_user_decorator.js';
import type { Actor } from '../../../shared/contracts/actor.js';
import { ProjectApplication } from '../application/project_application.js';
import type { ProjectDetailReadModel } from '../application/read_models/project_detail_read_model.js';
import type { ProjectSummaryReadModel } from '../application/read_models/project_summary_read_model.js';
import { SaveProjectDto } from './dto/save_project_dto.js';
import { ProjectSnapshotParser } from './parsers/project_snapshot_parser.js';

type SaveProjectPayload = z.infer<typeof SaveProjectDto>;

@ApiTags('projects')
@ApiBearerAuth()
@Controller('projects')
export class ProjectController {
  constructor(
    private projectApplication: ProjectApplication,
    private projectSnapshotParser: ProjectSnapshotParser,
  ) {}

  @ApiOperation({ summary: 'common.api_projects_list' })
  @Get()
  list(@CurrentUser() actor: Actor): Promise<ProjectSummaryReadModel[]> {
    return this.projectApplication.list(this.projectSnapshotParser.toListQuery(actor));
  }

  @ApiOperation({ summary: 'common.api_projects_get' })
  @Get(':id')
  get(@CurrentUser() actor: Actor, @Param('id') id: string): Promise<ProjectDetailReadModel> {
    return this.projectApplication.get(this.projectSnapshotParser.toGetQuery(id, actor));
  }

  @ApiOperation({ summary: 'common.api_projects_save' })
  @Put(':id')
  async save(
    @CurrentUser() actor: Actor,
    @Param('id') id: string,
    @Body({ schema: SaveProjectDto }) dto: SaveProjectPayload,
  ): Promise<ProjectDetailReadModel> {
    const result = await this.projectApplication.save(
      this.projectSnapshotParser.toSaveCommand(id, dto, actor),
    );
    return result.project;
  }
}
