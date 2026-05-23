import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateAddressDto {
  @ApiProperty({ example: 'Home', required: false })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty({ example: 'John', required: false })
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty({ example: 'Doe', required: false })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  recipientName?: string;

  @ApiProperty({ example: '+201000000000', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: '+20', required: false })
  @IsString()
  @IsOptional()
  countryCode?: string;

  @ApiProperty({ example: 'Cairo', required: false })
  @IsString()
  @IsOptional()
  governorate?: string;

  @ApiProperty({ example: 'Cairo', required: false })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiProperty({ example: 'Nasr City', required: false })
  @IsString()
  @IsOptional()
  region?: string;

  @ApiProperty({ example: 'Abbas El Akkad', required: false })
  @IsString()
  @IsOptional()
  street?: string;

  @ApiProperty({ example: '15A Abbas El Akkad, Nasr City, Cairo', required: false })
  @IsString()
  @IsOptional()
  fullAddress?: string;

  @ApiProperty({ example: '15A', required: false })
  @IsString()
  @IsOptional()
  building?: string;

  @ApiProperty({ example: '5', required: false })
  @IsString()
  @IsOptional()
  floor?: string;

  @ApiProperty({ example: '502', required: false })
  @IsString()
  @IsOptional()
  apartment?: string;

  @ApiProperty({ example: 'Near Starbucks', required: false })
  @IsString()
  @IsOptional()
  additionalInfo?: string;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
