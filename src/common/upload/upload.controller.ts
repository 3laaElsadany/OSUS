import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiConsumes,
  ApiBody,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiOkResponse,
} from '@nestjs/swagger';
import { UploadService } from './upload.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';

@ApiTags('Uploads')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('cloudinary')
  @ApiOperation({
    summary: 'Upload any file type to Cloudinary (Images, PDF, Video, etc.)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({
    description: 'Files uploaded successfully',
    schema: {
      example: {
        code: 200,
        status: true,
        data: [
          {
            url: 'https://res.cloudinary.com/.../document.pdf',
            filename: 'vnvzmmzjvcpsuf3yqcfq',
            originalname: 'my_file.pdf',
          },
        ],
        timestamp: '2026-02-05T15:31:52.525Z',
      },
    },
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files'))
  async upload(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    const results =
      await this.uploadService.uploadMultipleImagesToCloudinary(files);
    return results.map((result, index) => ({
      url: result.secure_url,
      filename: result.public_id,
      originalname: files[index].originalname,
    }));
  }

  // @Post('image')
  // @ApiOkResponse({
  //   description: 'Image uploaded successfully',
  //   schema: {
  //     example: {
  //       code: 200,
  //       status: true,
  //       data: {
  //         url: '/uploads/d65b67b4-3b6e-4788-a138-6f18b512f2ac.jpg',
  //         filename: 'd65b67b4-3b6e-4788-a138-6f18b512f2ac.jpg',
  //         originalname: 'nestjs.jpg',
  //       },
  //       timestamp: '2026-02-05T11:23:59.496Z',
  //     },
  //   },
  // })
  // @HttpCode(HttpStatus.OK)
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       file: {
  //         type: 'string',
  //         format: 'binary',
  //       },
  //     },
  //   },
  // })
  // @ApiOperation({ summary: 'Upload a single image (Max 5MB)' })
  // @UseInterceptors(FileInterceptor('file'))
  // @ApiConsumes('multipart/form-data')
  // uploadImage(
  //   @UploadedFile(
  //     new ParseFilePipe({
  //       validators: [
  //         new MaxFileSizeValidator({
  //           maxSize: 5 * 1024 * 1024, // 5MB
  //         }),
  //       ],
  //     }),
  //   )
  //   file: Express.Multer.File,
  // ) {
  //   return {
  //     url: this.uploadService.getFilePath(file),
  //     filename: file.filename,
  //     originalname: file.originalname,
  //   };
  // }

  // @Post('video')
  // @ApiOperation({ summary: 'Upload a single video (Max 50MB)' })
  // @ApiOkResponse({
  //   description: 'Video uploaded successfully',
  //   schema: {
  //     example: {
  //       code: 200,
  //       status: true,
  //       data: {
  //         url: '/uploads/d65b67b4-3b6e-4788-a138-6f18b512f2ac.mp4',
  //         filename: 'd65b67b4-3b6e-4788-a138-6f18b512f2ac.mp4',
  //         originalname: 'video.mp4',
  //       },
  //       timestamp: '2026-02-05T11:23:59.496Z',
  //     },
  //   },
  // })
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       file: {
  //         type: 'string',
  //         format: 'binary',
  //       },
  //     },
  //   },
  // })
  // @HttpCode(HttpStatus.OK)
  // @UseInterceptors(FileInterceptor('file'))
  // @ApiConsumes('multipart/form-data')
  // uploadVideo(
  //   @UploadedFile(
  //     new ParseFilePipe({
  //       validators: [
  //         new MaxFileSizeValidator({
  //           maxSize: 50 * 1024 * 1024, // 50MB
  //         }),
  //       ],
  //     }),
  //   )
  //   file: Express.Multer.File,
  // ) {
  //   return {
  //     url: this.uploadService.getFilePath(file),
  //     filename: file.filename,
  //     originalname: file.originalname,
  //   };
  // }

  // @Post('multiple')
  // @ApiOperation({ summary: 'Upload multiple images (Max 10 files)' })
  // @ApiBody({
  //   schema: {
  //     type: 'object',
  //     properties: {
  //       files: {
  //         type: 'array',
  //         items: {
  //           type: 'string',
  //           format: 'binary',
  //         },
  //       },
  //     },
  //   },
  // })
  // @ApiOkResponse({
  //   description: 'Multiple images uploaded successfully',
  //   schema: {
  //     example: {
  //       code: 200,
  //       status: true,
  //       data: [
  //         {
  //           url: '/uploads/5e0d10a3-1c05-412d-8607-aca3bfbe67c4.jpg',
  //           filename: '5e0d10a3-1c05-412d-8607-aca3bfbe67c4.jpg',
  //           originalname: 'nestjs.jpg',
  //         },
  //         {
  //           url: '/uploads/78478f46-6bc8-46a4-b9c2-05f3d8dad53b.jpg',
  //           filename: '78478f46-6bc8-46a4-b9c2-05f3d8dad53b.jpg',
  //           originalname: 'download (2).jpg',
  //         },
  //       ],
  //       timestamp: '2026-02-05T11:24:50.427Z',
  //     },
  //   },
  // })
  // @HttpCode(HttpStatus.OK)
  // @UseInterceptors(FilesInterceptor('files', 10))
  // @ApiConsumes('multipart/form-data')
  // uploadMultipleFiles(
  //   @UploadedFiles(
  //     new ParseFilePipe({
  //       validators: [
  //         new MaxFileSizeValidator({
  //           maxSize: 5 * 1024 * 1024, // per file
  //         }),
  //       ],
  //     }),
  //   )
  //   files: Express.Multer.File[],
  // ) {
  //   return files.map((file) => ({
  //     url: this.uploadService.getFilePath(file),
  //     filename: file.filename,
  //     originalname: file.originalname,
  //   }));
  // }
}
