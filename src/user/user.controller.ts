import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Query,
  Patch,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginDto } from './dto/login-user.dto';
import { User, UserRole } from './schema/user.schema';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { FindAllDto } from './dto/find-all.dto';
import { UpdateUserDto } from './dto/update-user.dto';

import { Public } from 'src/common/decorators/public.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import { Permission } from '../common/constants/permissions';
import { AuthGuard } from '@nestjs/passport';
import { GoogleMobileLoginDto } from './dto/google-mobile-login.dto';

@ApiTags('Users')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Public()
  @Post('google/mobile')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Log in or register with Google for mobile apps',
    description:
      'Accepts a Google ID token from a mobile client and returns an authenticated user session.',
  })
  @ApiBody({ type: GoogleMobileLoginDto })
  @ApiOkResponse({
    description: 'Success',
    schema: {
      example: {
        user: {
          email: 'user@gmail.com',
          firstName: 'John',
          lastName: 'Doe',
          role: 'user',
        },
        token: 'jwt_token',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Email already used with another provider',
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid Google token or unverified email',
  })
  @ApiInternalServerErrorResponse({
    description: 'Server error',
  })
  async googleMobileLogin(@Body() body: GoogleMobileLoginDto) {
    return this.userService.googleMobileLogin(body.idToken);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Register a new user',
    description:
      'Creates a new account and sends a verification OTP to the user email. If role is provided, requires Admin privileges.',
  })
  @ApiCreatedResponse({
    description: 'User registered successfully. OTP sent to email.',
    schema: {
      example: {
        code: 201,
        status: true,
        data: {
          message: 'User registered successfully. OTP sent to email.',
        },
        timestamp: '2026-01-29T12:43:14.373Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Bad Request - Invalid input data or email already exists.',
  })
  @Post('register')
  async create(@Body() createUserDto: CreateUserDto, @Request() req: any) {
    return await this.userService.register(createUserDto, req.user);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify User Email via OTP',
    description:
      'Verifies the user account using the 6-digit code sent to their email.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        otp: { type: 'string', example: '123456' },
      },
      required: ['email', 'otp'],
    },
  })
  @ApiOkResponse({
    description: 'Email verified successfully.',
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          message: 'Email verified successfully',
          user: {
            _id: '697b55df6f7bb1396d499506',
            firstName: 'John',
            lastName: 'Doe',
            phone: '+01556738584',
            email: 'test@example.com',
            role: 'user',
            isVerified: true,
            createdAt: '2026-01-29T12:43:11.823Z',
            updatedAt: '2026-01-29T12:43:11.823Z',
          },
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          passwordHash:
            '$2a$10$3I3OJf2u3tEw1wVxQWnNQO7eBvAq5Qy2VQeG2LkGQXxYwYHn0t8yMi',
        },
        timestamp: '2026-01-29T13:00:06.163Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Validation failed or OTP issues.',
  })
  @Post('verify-otp')
  async verifyOtp(@Body('email') email: string, @Body('otp') otp: string) {
    return await this.userService.verifyOtp(email, otp);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Resend Verification OTP',
    description:
      'Generates a new OTP and sends it to the user email if the account is not yet verified.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          example: 'user@example.com',
          description: 'The email address of the user',
        },
      },
      required: ['email'],
    },
  })
  @ApiOkResponse({
    description: 'New OTP sent successfully.',
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          status: 'OTP_RESENT',
          message: 'A new verification code has been sent to your email',
        },
        timestamp: '2026-01-29T14:09:20.724Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Bad Request - Email missing or user already verified.',
  })
  @ApiNotFoundResponse({
    description: 'Not Found - User does not exist.',
  })
  @Post('resend-otp')
  async resendOtp(@Body('email') email: string) {
    return this.userService.resendOtp(email);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request Password Reset OTP',
    description:
      'Sends a 6-digit OTP to the user email to initiate the password reset process.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          example: 'user@example.com',
        },
      },
      required: ['email'],
    },
  })
  @ApiOkResponse({
    description: 'OTP sent successfully to email.',
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          status: 'OTP_SENT',
          message: 'OTP has been sent to your email',
        },
        timestamp: '2026-01-29T14:17:33.683Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Bad Request - Email missing or account not verified.',
  })
  @ApiNotFoundResponse({
    description: 'Not Found - Email not found.',
  })
  @Post('forget-password')
  async forgetPassword(@Body('email') email: string) {
    return this.userService.forgetPassword(email);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reset Password using OTP',
    description:
      'Resets the user password after verifying the OTP code sent via email.',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        otp: { type: 'string', example: '123456' },
        newPassword: { type: 'string', example: 'StrongPassword123!' },
      },
      required: ['email', 'otp', 'newPassword'],
    },
  })
  @ApiOkResponse({
    description: 'Password changed successfully.',
    schema: {
      example: {
        code: 200,
        status: true,
        data: {
          status: 'SUCCESS',
          message: 'Your password changed successfully',
        },
        timestamp: '2026-01-29T14:25:50.694Z',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Bad Request - OTP expired, invalid, or missing fields.',
  })
  @ApiNotFoundResponse({
    description: 'Not Found - User not found.',
  })
  @Post('reset-password')
  async resetPasswordWithOTP(
    @Body('email') email: string,
    @Body('otp') otp: string,
    @Body('newPassword') newPassword: string,
  ) {
    return this.userService.resetPasswordWithOTP(email, otp, newPassword);
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'User login',
    description:
      'Authenticates a user with email and password, returns user data and JWT token.',
  })
  @ApiBody({
    type: LoginDto,
    description: 'User login credentials',
  })
  @ApiOkResponse({
    description: 'Login successful',
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password',
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data or Email not verified',
  })
  async login(@Body() loginDto: LoginDto) {
    const { email, password } = loginDto;
    return await this.userService.login(email, password);
  }

  @Get('')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.USER_READ)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get all users with search and sorting',
    description:
      'Retrieves a list of users with optional search across firstName, lastName, and role fields, plus sorting. Requires authentication.',
  })
  @ApiBearerAuth()
  @ApiOkResponse({
    description: 'List of users retrieved successfully',
    type: [User],
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - invalid or missing token',
  })
  async findAll(@Query() searchDto: FindAllDto, @Request() req: any) {
    const currentUserId = req.user.userId;
    return await this.userService.findAll(searchDto, currentUserId);
  }

  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get user by ID',
    description: 'Retrieves a user by their unique identifier.',
  })
  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiOkResponse({
    description: 'User retrieved successfully',
    type: User,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid ID format',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - invalid or missing token',
  })
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.userService.findOne(id);
  }

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update user by ID',
    description: 'Updates a user by their unique identifier.',
  })
  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiBody({
    type: UpdateUserDto,
    description: 'Updated user data',
  })
  @ApiOkResponse({
    description: 'User updated successfully',
    type: User,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid input data or ID format',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - invalid or missing token',
  })
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req: any,
  ) {
    const requesterId = req.user.userId;
    return await this.userService.update(id, updateUserDto, requesterId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(Permission.USER_DELETE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete user',
    description:
      'Deletes a user by their unique identifier. Requires authentication and admin/super-admin role.',
  })
  @ApiBearerAuth()
  @ApiParam({
    name: 'id',
    description: 'User ID',
    example: '507f1f77bcf86cd799439011',
  })
  @ApiOkResponse({
    description: 'User deleted successfully',
    type: User,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
  })
  @ApiBadRequestResponse({
    description: 'Invalid ID format',
  })
  @ApiUnauthorizedResponse({
    description: 'Unauthorized - invalid or missing token',
  })
  @ApiForbiddenResponse({
    description: 'Forbidden - insufficient permissions to delete users',
  })
  async deleteUser(@Param('id') id: string, @Request() req: any) {
    const requesterId = req.user.userId;
    return await this.userService.remove(id, requesterId);
  }
}
