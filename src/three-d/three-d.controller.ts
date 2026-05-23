import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Body,
  Res,
  Query,
  Get,
  Param,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiConsumes,
  ApiBody,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
  ApiPropertyOptional,
  ApiQuery,
} from '@nestjs/swagger';
import { ThreeDService } from './three-d.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
import { Response } from 'express';
import { Public } from '../common/decorators/public.decorator';

class Generate3DDto {
  @ApiPropertyOptional({ description: 'Real width of the mockup in cm', default: 3000 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  real_width?: number;

  @ApiPropertyOptional({ description: 'Wall height in cm', default: 280 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  wall_height?: number;

  @ApiPropertyOptional({ description: 'Wall thickness in cm', default: 15 })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  wall_thickness?: number;
}

@ApiTags('3D Generation')
@ApiBearerAuth()
@Controller('three-d')
export class ThreeDController {
  constructor(private readonly threeDService: ThreeDService) {}

  @Public()
  @Get('preview')
  @ApiOperation({ summary: 'Preview a 3D model in the browser' })
  async preview(@Query('url') url: string, @Res() res: Response) {
    if (!url) {
      return res.status(400).send('Model URL is required');
    }

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>3D Model Preview</title>
          <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js"></script>
          <style>
            body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #f0f0f0; }
            model-viewer { width: 100%; height: 100%; --poster-color: transparent; }
            .controls { position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); background: rgba(255,255,255,0.8); padding: 10px; border-radius: 20px; font-family: sans-serif; }
          </style>
        </head>
        <body>
          <model-viewer 
            src="${url}" 
            ar 
            ar-modes="webxr scene-viewer quick-look" 
            camera-controls 
            shadow-intensity="1" 
            auto-rotate 
            touch-action="pan-y">
            <div slot="progress-bar"></div>
          </model-viewer>
          <div class="controls">Drag to rotate • Pinch to zoom</div>
        </body>
      </html>
    `;
    res.setHeader('Content-Type', 'text/html');
    return res.send(html);
  }

  @UseGuards(JwtAuthGuard)
  @Post('generate')
  @ApiOperation({
    summary: 'Generate a 3D model from a mockup image',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: '3D model generated successfully',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Mockup image to generate 3D model from',
        },
        real_width: { type: 'number', default: 3000 },
        wall_height: { type: 'number', default: 280 },
        wall_thickness: { type: 'number', default: 15 },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.OK)
  async generate(
    @UploadedFile() file: Express.Multer.File,
    @Body() dto: Generate3DDto,
    @Res() res: Response,
  ) {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    const result = await this.threeDService.generate3DModel(file, dto);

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
}
