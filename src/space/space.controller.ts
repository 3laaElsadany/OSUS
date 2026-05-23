import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateSpaceDto } from './dto/create-space.dto';
import { UpdateSpaceDto } from './dto/update-space.dto';
import { SpaceService } from './space.service';
import { Space } from './schema/space.schema';

import { SpaceFilterDto } from './dto/space-filter.dto';
import { Public } from '../common/decorators/public.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';

@ApiTags('Spaces')
@Controller('spaces')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class SpaceController {
  constructor(private readonly spaceService: SpaceService) {}

  @Post()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new space' })
  @ApiResponse({
    status: 201,
    description: 'Space created successfully',
    type: Space,
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  @ApiResponse({
    status: 404,
    description: 'Unit with ID 60d5ecb8b392d7001f4e3b5e not found',
  })
  create(@Body() createSpaceDto: CreateSpaceDto) {
    return this.spaceService.create(createSpaceDto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all spaces with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Paginated list of spaces' })
  findAll(@Query() filterDto: SpaceFilterDto) {
    return this.spaceService.findAll(filterDto);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get space by ID' })
  @ApiParam({ name: 'id', description: 'Space ID' })
  @ApiResponse({ status: 200, description: 'Space found', type: Space })
  @ApiResponse({ status: 404, description: 'Space not found' })
  findOne(@Param('id') id: string) {
    return this.spaceService.findOne(id);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update space by ID' })
  @ApiParam({ name: 'id', description: 'Space ID' })
  @ApiResponse({
    status: 404,
    description: 'Unit with ID 60d5ecb8b392d7001f4e3b5e not found',
  })
  @ApiResponse({
    status: 200,
    description: 'Space updated successfully',
    type: Space,
  })
  @ApiResponse({ status: 404, description: 'Space not found' })
  update(@Param('id') id: string, @Body() updateSpaceDto: UpdateSpaceDto) {
    return this.spaceService.update(id, updateSpaceDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete space by ID' })
  @ApiParam({ name: 'id', description: 'Space ID' })
  @ApiResponse({ status: 200, description: 'Space deleted successfully' })
  @ApiResponse({ status: 404, description: 'Space not found' })
  remove(@Param('id') id: string) {
    return this.spaceService.remove(id);
  }
}
