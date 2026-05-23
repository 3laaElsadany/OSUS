import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiConsumes,
  ApiResponse,
} from '@nestjs/swagger';
import { PortfolioService } from './portfolio.service';
import { CreatePortfolioDto, UpdatePortfolioDto } from './dto/portfolio.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';

import { PortfolioFilterDto } from './dto/portfolio-filter.dto';
import { Public } from '../common/decorators/public.decorator';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { UploadService } from '../common/upload/upload.service';
import { Portfolio } from './schema/portfolio.schema';

@ApiTags('Portfolio (Our Works)')
@Controller('portfolio')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class PortfolioController {
  constructor(
    private readonly portfolioService: PortfolioService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions(Permission.PORTFOLIO_CREATE)
  @ApiOperation({ summary: 'Create a new project (Admin)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Project created successfully',
    type: Portfolio,
  })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'coverImage', maxCount: 1 },
      { name: 'gallery', maxCount: 10 },
    ]),
  )
  async create(
    @Body() createPortfolioDto: CreatePortfolioDto,
    @UploadedFiles()
    files: {
      coverImage?: Express.Multer.File[];
      gallery?: Express.Multer.File[];
    },
  ) {
    if (files?.coverImage && files.coverImage.length > 0) {
      const coverResult = await this.uploadService.uploadImageToCloudinary(
        files.coverImage[0],
      );
      createPortfolioDto.coverImage = coverResult.secure_url;
    }

    if (files?.gallery && files.gallery.length > 0) {
      const galleryResults =
        await this.uploadService.uploadMultipleImagesToCloudinary(
          files.gallery,
        );
      const galleryUrls = galleryResults.map((res) => res.secure_url);
      createPortfolioDto.gallery = [
        ...(createPortfolioDto.gallery || []),
        ...galleryUrls,
      ];
    }

    return this.portfolioService.create(createPortfolioDto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all projects with filtering and pagination' })
  findAll(@Query() filterDto: PortfolioFilterDto) {
    return this.portfolioService.findAll(filterDto);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get project details' })
  findOne(@Param('id') id: string) {
    return this.portfolioService.findOne(id);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @RequirePermissions(Permission.PORTFOLIO_UPDATE)
  @ApiOperation({ summary: 'Update project (Admin)' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Project updated successfully',
    type: Portfolio,
  })
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'coverImage', maxCount: 1 },
      { name: 'gallery', maxCount: 10 },
    ]),
  )
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePortfolioDto,
    @UploadedFiles()
    files: {
      coverImage?: Express.Multer.File[];
      gallery?: Express.Multer.File[];
    },
  ) {
    if (files?.coverImage && files.coverImage.length > 0) {
      const coverResult = await this.uploadService.uploadImageToCloudinary(
        files.coverImage[0],
      );
      updateDto.coverImage = coverResult.secure_url;
    }

    if (files?.gallery && files.gallery.length > 0) {
      const galleryResults =
        await this.uploadService.uploadMultipleImagesToCloudinary(
          files.gallery,
        );
      const galleryUrls = galleryResults.map((res) => res.secure_url);
      updateDto.gallery = [...(updateDto.gallery || []), ...galleryUrls];
    }

    return this.portfolioService.update(id, updateDto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @RequirePermissions(Permission.PORTFOLIO_DELETE)
  @ApiOperation({ summary: 'Delete project (Admin)' })
  remove(@Param('id') id: string) {
    return this.portfolioService.remove(id);
  }
}
