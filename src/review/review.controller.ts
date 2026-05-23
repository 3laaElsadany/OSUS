import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/review.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';
import { FilesInterceptor } from '@nestjs/platform-express';
import { UploadService } from '../common/upload/upload.service';

@ApiTags('Reviews')
@Controller('reviews')
export class ReviewController {
  constructor(
    private readonly reviewService: ReviewService,
    private readonly uploadService: UploadService,
  ) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Add a review for a product' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('images', 5))
  async create(
    @Request() req,
    @Body() createReviewDto: CreateReviewDto,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (files && files.length > 0) {
      const uploadResults =
        await this.uploadService.uploadMultipleImagesToCloudinary(files);
      const urls = uploadResults.map((result) => result.secure_url);

      // Ensure images is an array before spreading
      const existingImages = Array.isArray(createReviewDto.images)
        ? createReviewDto.images
        : [];
      createReviewDto.images = [...existingImages, ...urls];
    }
    return this.reviewService.create(req.user.userId, createReviewDto);
  }

  @Get('product/:productId')
  @ApiOperation({ summary: 'Get reviews for a product' })
  findAllByProduct(@Param('productId') productId: string) {
    return this.reviewService.findAllByProduct(productId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @ApiOperation({ summary: 'Delete a review (User own or Admin)' })
  remove(@Request() req, @Param('id') id: string) {
    return this.reviewService.remove(req.user.userId, id, req.user.role);
  }
}
