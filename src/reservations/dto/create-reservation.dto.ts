import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateReservationDto {
  @ApiProperty({ example: '66b8f9c2e2a4f1a9b1234567' })
  @IsNotEmpty()
  serviceId: string;

  @ApiProperty({ example: 'Ahmed Ali' })
  @IsString()
  clientName: string;

  @ApiProperty({ example: '01012345678' })
  @IsString()
  phone: string;

  @ApiProperty({ example: 'Nasr City' })
  @IsString()
  address: string;

  @ApiProperty({ example: '2026-02-01' })
  @IsString()
  date: string;

  @ApiProperty({ example: '10:00' })
  @IsString()
  startTime: string;
}
