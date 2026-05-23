import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  UploadedFile,
  Query,
} from '@nestjs/common';
import { BannerService } from './banner.service';
import { BannerDocument } from './schema/banner.schema';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UploadService } from '../common/upload/upload.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Banners')
@Controller('banners')
export class BannerController {
  constructor(
    private readonly bannerService: BannerService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions(Permission.BANNER_CREATE)
  @ApiOperation({ summary: 'Create new banners by uploading one or more images' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images'))
  async create(
    @Body() createBannerDto: CreateBannerDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const results: BannerDocument[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const uploadResult = await this.uploadService.uploadImageToCloudinary(file);
        const banner = await this.bannerService.create({
          imageUrl: uploadResult.secure_url,
          order: createBannerDto.order || 0,
          isActive: createBannerDto.isActive !== undefined ? createBannerDto.isActive : true,
        });
        results.push(banner);
      }
    }
    return results;
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all banners' })
  findAll(@Query('isActive') isActive?: boolean) {
    return this.bannerService.findAll(isActive);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get a banner by ID' })
  findOne(@Param('id') id: string) {
    return this.bannerService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions(Permission.BANNER_UPDATE)
  @ApiOperation({ summary: 'Update a banner (image or status)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @Body() updateBannerDto: UpdateBannerDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const updateData: any = { ...updateBannerDto };
    if (file) {
      const uploadResult = await this.uploadService.uploadImageToCloudinary(file);
      updateData.imageUrl = uploadResult.secure_url;
    }
    return this.bannerService.update(id, updateData);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions(Permission.BANNER_DELETE)
  @ApiOperation({ summary: 'Delete a banner' })
  remove(@Param('id') id: string) {
    return this.bannerService.remove(id);
  }
}
