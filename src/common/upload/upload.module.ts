import { Module } from '@nestjs/common';
import { UploadController } from './upload.controller';
import { UploadService } from './upload.service';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
@Module({
  imports: [
    CloudinaryModule,
    // MulterModule.register({
    //   storage: diskStorage({
    //     destination: './uploads',
    //     filename: (req, file, cb) => {
    //       cb(null, `${uuidv4()}${extname(file.originalname)}`);
    //     },
    //   }),
    //   fileFilter: (req, file, cb) => {
    //     const isImage = file.mimetype.startsWith('image/');
    //     const isVideo = file.mimetype.startsWith('video/');

    //     // image endpoint
    //     if (req.url.includes('image') && isImage) {
    //       return cb(null, true);
    //     }

    //     // video endpoint
    //     if (req.url.includes('video') && isVideo) {
    //       return cb(null, true);
    //     }

    //     // multiple images endpoint
    //     if (req.url.includes('multiple') && isImage) {
    //       return cb(null, true);
    //     }

    //     cb(new Error('Invalid file type'), false);
    //   },
    // }),
  ],
  controllers: [UploadController],
  providers: [UploadService],
  exports: [UploadService],
})
export class UploadModule {}
