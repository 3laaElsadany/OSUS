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
  UploadedFile,
  Query,
} from '@nestjs/common';
import { TipService } from './tip.service';
import { CreateTipDto } from './dto/create-tip.dto';
import { UpdateTipDto } from './dto/update-tip.dto';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from '../common/upload/upload.service';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Tips')
@Controller('tips')
export class TipController {
  constructor(
    private readonly tipService: TipService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions(Permission.TIP_CREATE)
  @ApiOperation({ summary: 'Create a new tip (Admin)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() createTipDto: CreateTipDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      const uploadResult = await this.uploadService.uploadImageToCloudinary(file);
      createTipDto.image = uploadResult.secure_url;
    }
    return this.tipService.create(createTipDto);
  }

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all tips' })
  findAll(@Query('isActive') isActive?: boolean) {
    return this.tipService.findAll(isActive);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get a tip by ID' })
  findOne(@Param('id') id: string) {
    return this.tipService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions(Permission.TIP_UPDATE)
  @ApiOperation({ summary: 'Update a tip (Admin)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @Body() updateTipDto: UpdateTipDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      const uploadResult = await this.uploadService.uploadImageToCloudinary(file);
      updateTipDto.image = uploadResult.secure_url;
    }
    return this.tipService.update(id, updateTipDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiBearerAuth()
  @RequirePermissions(Permission.TIP_DELETE)
  @ApiOperation({ summary: 'Delete a tip (Admin)' })
  remove(@Param('id') id: string) {
    return this.tipService.remove(id);
  }
}
