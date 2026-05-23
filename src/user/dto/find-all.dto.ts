import { ApiProperty } from '@nestjs/swagger';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { UserRole } from '../schema/user.schema';
import { IsOptional, IsEnum } from 'class-validator';

export class FindAllDto extends PaginationDto {
  @ApiProperty({
    description: 'Filter users by role',
    example: UserRole.ADMIN,
    enum: UserRole,
    required: false,
  })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
