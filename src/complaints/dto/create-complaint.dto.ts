import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateComplaintDto {
  @ApiProperty({ example: 'Late service' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'The service provider arrived late' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ example: 'service' })
  @IsString()
  @IsNotEmpty()
  type: string;
}
