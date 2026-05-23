import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsBoolean, IsOptional, IsUrl } from 'class-validator';

export class CreateVideoDto {
  @ApiProperty({ example: 'شاهد كيف تصمم غرفة نوم مثالية بأحدث الألوان والإضاءات' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'https://www.youtube.com/watch?v=example' })
  @IsNotEmpty()
  @IsUrl()
  videoUrl: string;

  @ApiProperty({ type: 'string', format: 'binary', description: 'Video thumbnail image' })
  thumbnail: any;

  @ApiPropertyOptional({ example: '3D DESIGN' })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
