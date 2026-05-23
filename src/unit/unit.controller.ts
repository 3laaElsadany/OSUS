import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Request,
  HttpCode,
  HttpStatus,
  UseGuards,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
} from '@nestjs/swagger';
import { UnitService } from './unit.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

import { UnitFilterDto } from './dto/unit-filter.dto';
import { Public } from '../common/decorators/public.decorator';

import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';

@ApiTags('Units')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('units')
export class UnitController {
  constructor(private readonly unitService: UnitService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create a new unit for current user',
  })
  @ApiCreatedResponse({
    description: 'Unit created successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data',
  })
  async create(@Body() createUnitDto: CreateUnitDto, @Request() req: any) {
    const ownerId = req.user.userId;
    return this.unitService.create(createUnitDto, ownerId);
  }

  @Public()
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get all units with filtering and pagination',
  })
  @ApiOkResponse({
    description: 'Units retrieved successfully',
  })
  async findAll(@Query() filterDto: UnitFilterDto) {
    return this.unitService.findAll(filterDto);
  }

  @Public()
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get unit by id (Public or User specific)',
  })
  @ApiOkResponse({
    description: 'Unit retrieved successfully',
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
  })
  async findOne(@Param('id') id: string, @Request() req: any) {
    // If authenticated, req.user might be populated if we allow partial auth?
    // But with @Public(), AuthGuard is skipped, so req.user will be undefined.
    // However, JwtAuthGuard usually handles this by extracting user if present?
    // No, if we return true in canActivate, we skip passport.
    // If we want optional auth, we should NOT use @Public() but allow GET in Guard.
    // But I will apply @Public() as requested.
    // If the logic depends on req.user, it will fail or treat as public.
    const ownerId = req.user?.userId;
    if (ownerId) {
      return this.unitService.findOne(id, ownerId);
    }
    return this.unitService.findOnePublic(id);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update unit by id for current user',
  })
  @ApiOkResponse({
    description: 'Unit updated successfully',
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
  })
  async update(
    @Param('id') id: string,
    @Body() updateUnitDto: UpdateUnitDto,
    @Request() req: any,
  ) {
    const ownerId = req.user.userId;
    return this.unitService.update(id, ownerId, updateUnitDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete unit by id for current user',
  })
  @ApiOkResponse({
    description: 'Unit deleted successfully',
  })
  @ApiNotFoundResponse({
    description: 'Unit not found',
  })
  async remove(@Param('id') id: string, @Request() req: any) {
    const ownerId = req.user.userId;
    return this.unitService.remove(id, ownerId);
  }
}
