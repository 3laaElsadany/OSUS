import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ThreeDService {
  private readonly logger = new Logger(ThreeDService.name);
  private readonly apiUrl: string;

  constructor(private readonly configService: ConfigService) {
    // We can get the URL from config, but the user provided a hardcoded one.
    // I'll use the one provided by the user as a default.
    this.apiUrl = this.configService.get<string>('THREE_D_API_URL') || 'http://127.0.0.1:8000/generate-3d';
  }

  async generate3DModel(
    file: Express.Multer.File,
    options?: { real_width?: number; wall_height?: number; wall_thickness?: number },
  ): Promise<any> {
    const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
    return this.sendTo3DAPI(blob, file.originalname, options);
  }

  async generate3DModelFromUrl(
    url: string,
    options?: { real_width?: number; wall_height?: number; wall_thickness?: number },
  ): Promise<any> {
    try {
      this.logger.log(`Fetching image from URL: ${url}`);
      const response = await fetch(url);
      if (!response.ok) {
        throw new BadRequestException(`Failed to fetch image from URL: ${url}`);
      }
      const blob = await response.blob();
      const filename = url.split('/').pop() || 'image.jpg';
      return this.sendTo3DAPI(blob, filename, options);
    } catch (error) {
      this.logger.error(`Error generating 3D model from URL: ${error.message}`);
      throw new BadRequestException(`Failed to generate 3D model from URL: ${error.message}`);
    }
  }

  private async sendTo3DAPI(
    blob: Blob,
    filename: string,
    options?: { real_width?: number; wall_height?: number; wall_thickness?: number },
  ): Promise<any> {
    try {
      const formData = new FormData();
      // Use 'file' instead of 'image' as per the 3D API requirements (422 error fix)
      formData.append('file', blob, filename);

      if (options?.real_width !== undefined) {
        formData.append('real_width', options.real_width.toString());
      }
      if (options?.wall_height !== undefined) {
        formData.append('wall_height', options.wall_height.toString());
      }
      if (options?.wall_thickness !== undefined) {
        formData.append('wall_thickness', options.wall_thickness.toString());
      }

      this.logger.log(`Sending image to 3D generation API: ${this.apiUrl}`);

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`3D Generation API error: ${response.status} - ${errorText}`);
        throw new BadRequestException(`Failed to generate 3D model: ${errorText}`);
      }

      const contentType = response.headers.get('content-type') || '';
      
      if (contentType.includes('application/json')) {
        const result = await response.json();
        this.logger.log('3D model info received as JSON');
        return result;
      } else {
        // Handle binary file response (e.g. .obj, .glb)
        this.logger.log('3D model file received as binary data');
        const buffer = await response.arrayBuffer();
        const contentDisposition = response.headers.get('content-disposition') || '';
        const match = contentDisposition.match(/filename="(.+)"/);
        const resultFilename = match ? match[1] : 'model.obj';
        
        return {
          isBinary: true,
          buffer: Buffer.from(buffer),
          filename: resultFilename,
          contentType: contentType || 'application/octet-stream',
        };
      }
    } catch (error) {
      this.logger.error(`Unexpected error during 3D generation: ${error.message}`);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Error communicating with 3D generation API: ${error.message}`);
    }
  }
}
