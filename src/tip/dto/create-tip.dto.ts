import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsBoolean, IsOptional } from 'class-validator';

export class CreateTipDto {
  @ApiProperty({ example: 'أخطاء شائعة في تصميم غرفة المعيشة وطرق تجنبها' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'يقع الكثيرون في نفس الأخطاء عند تصميم غرفة المعيشة...' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ type: 'string', format: 'binary', description: 'Tip thumbnail image' })
  image: any;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
