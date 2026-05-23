import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ example: 'Home' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'John Doe', required: false })
  @IsString()
  @IsOptional()
  recipientName?: string;

  @ApiProperty({ example: '+201000000000' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: '+20' })
  @IsString()
  @IsNotEmpty()
  countryCode: string;

  @ApiProperty({ example: 'Cairo' })
  @IsString()
  @IsNotEmpty()
  governorate: string;

  @ApiProperty({ example: 'Cairo' })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: 'Nasr City' })
  @IsString()
  @IsOptional()
  region?: string;

  @ApiProperty({ example: 'Abbas El Akkad' })
  @IsString()
  @IsOptional()
  street?: string;

  @ApiProperty({ example: '15A Abbas El Akkad, Nasr City, Cairo' })
  @IsString()
  @IsNotEmpty()
  fullAddress: string;

  @ApiProperty({ example: '15A' })
  @IsString()
  @IsNotEmpty()
  building: string;

  @ApiProperty({ example: '5' })
  @IsString()
  @IsNotEmpty()
  floor: string;

  @ApiProperty({ example: '502' })
  @IsString()
  @IsNotEmpty()
  apartment: string;

  @ApiProperty({ example: 'Near Starbucks', required: false })
  @IsString()
  @IsOptional()
  additionalInfo?: string;

  @ApiProperty({ example: false, required: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
