import { BadRequestException, Injectable } from '@nestjs/common';
import { CloudinaryService } from '../cloudinary/cloudinary.service';

@Injectable()
export class UploadService {
  constructor(private cloudinary: CloudinaryService) {}
  // getFilePath(file: Express.Multer.File): string {
  //   // In production, this should return the full URL or CDN path
  //   // For local dev, we'll return the relative path
  //   return `/uploads/${file.filename}`;
  // }

  async uploadImageToCloudinary(file: Express.Multer.File) {
    return this.cloudinary.uploadImage(file).catch((error) => {
      console.error('Cloudinary upload error:', error);
      throw new BadRequestException(error.message || 'Invalid file type.');
    });
  }

  async uploadMultipleImagesToCloudinary(files: Express.Multer.File[]) {
    const uploadPromises = files.map((file) =>
      this.cloudinary.uploadImage(file),
    );
    return Promise.all(uploadPromises).catch((error) => {
      console.error('Cloudinary upload error:', error);
      throw new BadRequestException(error.message || 'Error uploading files');
    });
  }
}
