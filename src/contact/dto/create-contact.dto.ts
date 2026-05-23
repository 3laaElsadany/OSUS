import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, IsPhoneNumber, IsOptional } from 'class-validator';

export class CreateContactDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '+201234567890' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'Question about prices' })
  @IsString()
  @IsNotEmpty()
  subject: string;

  @ApiProperty({ example: 'Support' })
  @IsString()
  @IsNotEmpty()
  subType: string;

  @ApiProperty({ example: 'Can you provide a quote for my project?' })
  @IsString()
  @IsNotEmpty()
  description: string;
}

export class UpdateContactStatusDto {
  @ApiProperty({ enum: ['PENDING', 'REPLIED', 'ARCHIVED'], example: 'REPLIED' })
  @IsString()
  @IsNotEmpty()
  status: string;
}
