import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
  Query,
  UseInterceptors,
  UploadedFile,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
  ApiConsumes,
} from '@nestjs/swagger';
import { DesignRequestService } from './design-request.service';
import {
  CreateDesignRequestDto,
  UpdateDesignRequestStatusDto,
} from './dto/design-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DesignRequestStatus } from './schema/design-request.schema';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from '../common/upload/upload.service';

@ApiTags('Design Requests')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('design-requests')
export class DesignRequestController {
  constructor(
    private readonly designRequestService: DesignRequestService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Submit a new design request' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('planImage'))
  async create(
    @Request() req,
    @Body() createDto: CreateDesignRequestDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      const uploadResult =
        await this.uploadService.uploadImageToCloudinary(file);
      createDto.planImage = uploadResult.secure_url;
    }
    return this.designRequestService.create(req.user.userId, createDto);
  }

  @Get('my-requests')
  @ApiOperation({ summary: 'Get current user requests' })
  findMyRequests(@Request() req) {
    return this.designRequestService.findAll({ userId: req.user.userId });
  }

  @Get()
  @RequirePermissions(Permission.DESIGN_REQUEST_READ_ALL)
  @ApiOperation({ summary: 'Get all requests (Admin)' })
  @ApiQuery({ name: 'status', enum: DesignRequestStatus, required: false })
  findAll(@Query() query: any) {
    return this.designRequestService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get request details' })
  findOne(@Param('id') id: string) {
    return this.designRequestService.findOne(id);
  }

  @Post(':id/generate-3d')
  @ApiOperation({ summary: 'Generate 3D model for an existing design request' })
  async generate3D(
    @Param('id') id: string,
    @Res() res: Response,
    @Body()
    options?: {
      real_width?: number;
      wall_height?: number;
      wall_thickness?: number;
    },
  ) {
    const result = await this.designRequestService.generate3D(id, options);

    if (result.isBinary) {
      res.setHeader('Content-Type', result.contentType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${result.filename}"`,
      );
      return res.send(result.buffer);
    }

    return res.status(HttpStatus.OK).json(result);
  }

  @Patch(':id/status')
  @RequirePermissions(Permission.DESIGN_REQUEST_UPDATE_STATUS)
  @ApiOperation({ summary: 'Update request status (Admin)' })
  updateStatus(
    @Param('id') id: string,
    @Body() updateDto: UpdateDesignRequestStatusDto,
  ) {
    return this.designRequestService.updateStatus(id, updateDto);
  }

  @Delete(':id')
  @RequirePermissions(Permission.DESIGN_REQUEST_DELETE)
  @ApiOperation({ summary: 'Delete request (Admin)' })
  remove(@Param('id') id: string) {
    return this.designRequestService.remove(id);
  }
}
