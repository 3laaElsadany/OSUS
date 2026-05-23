import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ForbiddenException,
  Inject,
  BadRequestException,
} from '@nestjs/common';
import { OAuth2Client } from 'google-auth-library';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as https from 'https';
import { User, UserDocument, UserRole } from './schema/user.schema';
import {
  PendingRegistration,
  PendingRegistrationDocument,
} from './schema/pending-registration.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PaginationDto } from 'src/common/dto/pagination.dto';
import { FindAllDto } from './dto/find-all.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { Logger } from 'winston';
import { EmailService } from 'src/email/email.service';
import { getPermissionsForRole } from 'src/common/utils/role-permissions';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(PendingRegistration.name)
    private pendingModel: Model<PendingRegistrationDocument>,
    private jwtService: JwtService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    private readonly emailService: EmailService,
  ) {
    console.log(process.env.GOOGLE_CLIENT_ID);
  }

  private googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  private buildAuthResponse(user: any): { user: any; token: string } {
    const payload = this.generateTokenPayload(user);
    const token = this.jwtService.sign(payload);

    const userObj = user.toObject ? user.toObject() : { ...user };
    userObj.permissions = payload.permissions;
    delete userObj.password;

    return { user: userObj, token };
  }

  // async socialLogin(user) {
  //   return this.buildAuthResponse(user);
  // }

  async googleMobileLogin(idToken: string) {
    const googleClientId = process.env.GOOGLE_CLIENT_ID;

    if (!googleClientId) {
      throw new Error('GOOGLE_CLIENT_ID is not configured');
    }

    const ticket = await this.googleClient.verifyIdToken({
      idToken,
      audience: googleClientId,
    });

    const payload = ticket.getPayload();

    if (!payload) {
      throw new UnauthorizedException('Invalid Google token');
    }

    if (!payload.email) {
      throw new UnauthorizedException('Google account does not contain email');
    }

    if (!payload.email_verified) {
      throw new UnauthorizedException('Google email is not verified');
    }

    const email = payload.email.toLowerCase();

    const existingUser = await this.userModel.findOne({
      email,
    });

    if (existingUser && existingUser.provider !== 'google') {
      throw new BadRequestException(
        'This email is already registered with another provider',
      );
    }

    let user = await this.userModel.findOne({
      email,
      provider: 'google',
    });

    if (!user) {
      user = await this.userModel.create({
        email: email.toLowerCase(),
        firstName: payload.given_name || '',
        lastName: payload.family_name || '',
        role: UserRole.USER,
        isVerified: true,
        provider: 'google',
        googleId: payload.sub,
      });
    }

    return this.buildAuthResponse(user);
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email }).exec();
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    requesterId: string,
  ): Promise<User> {
    const requester = await this.findOne(requesterId);
    const targetUser = await this.findOne(id);

    if (requesterId !== id) {
      // Super-admins cannot be updated by anyone
      if (targetUser.role === UserRole.SUPERADMIN) {
        throw new ForbiddenException('Super-admin accounts cannot be updated');
      }

      // Admins can only be updated by super-admins
      if (
        targetUser.role === UserRole.ADMIN &&
        requester.role !== UserRole.SUPERADMIN
      ) {
        throw new ForbiddenException(
          'Only super-admins can update admin accounts',
        );
      }

      // General permission check - only admins and super-admins can update users
      if (![UserRole.ADMIN, UserRole.SUPERADMIN].includes(requester.role)) {
        throw new ForbiddenException(
          'You do not have permission to update users',
        );
      }
    }

    // Prevent users from updating their own role to a higher level
    if (
      requesterId === id &&
      updateUserDto.role &&
      updateUserDto.role !== targetUser.role
    ) {
      throw new ForbiddenException('You cannot change your own role');
    }

    const saltRounds = 10;
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(
        updateUserDto.password,
        saltRounds,
      );
    }

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();
    if (!updatedUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return updatedUser;
  }

  async validatePassword(
    email: string,
    password: string,
  ): Promise<UserDocument | null> {
    const user = await this.userModel
      .findOne({ email })
      .select('+password')
      .exec();
    if (!user || !user.password) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }
    return null;
  }

  private canCreateUserWithRole(
    creatorRole: UserRole,
    targetRole: UserRole,
  ): boolean {
    switch (creatorRole) {
      case UserRole.SUPERADMIN:
        // Super admin can create any role
        return true;
      case UserRole.ADMIN:
        // Admin can create any role except super admin
        return targetRole !== UserRole.SUPERADMIN;
      case UserRole.EMPLOYEE:
      case UserRole.MARKETER:
        // Employees and marketers cannot create users
        return false;
      default:
        return false;
    }
  }

  async verifyOtp(
    email: string,
    otp: string,
  ): Promise<{
    message: string;
    user: any;
    token: string;
    passwordHash: string;
  }> {
    const normalizedEmail = email.toLowerCase();
    const existingUser = await this.userModel.findOne({
      email: normalizedEmail,
    });
    if (existingUser) {
      if (existingUser.isVerified) {
        const payload = this.generateTokenPayload(existingUser);
        const token = this.jwtService.sign(payload);
        const withPassword = await this.userModel
          .findOne({ email: normalizedEmail })
          .select('+password');

        const userObj = existingUser.toObject
          ? existingUser.toObject()
          : { ...existingUser };
        userObj.permissions = payload.permissions;

        return {
          message: 'Email already verified',
          user: userObj,
          token,
          passwordHash: withPassword?.password ?? '',
        };
      }
      if (!existingUser.otp || existingUser.otp !== otp) {
        throw new BadRequestException('Invalid OTP');
      }
      const now = new Date();
      if (!existingUser.otpExpiresAt || now > existingUser.otpExpiresAt) {
        throw new BadRequestException('OTP has expired');
      }
      existingUser.isVerified = true;
      existingUser.otp = null;
      existingUser.otpExpiresAt = null;
      await existingUser.save();
      const payload = this.generateTokenPayload(existingUser);
      const token = this.jwtService.sign(payload);
      const withPassword = await this.userModel
        .findOne({ email: normalizedEmail })
        .select('+password');

      const userObj = existingUser.toObject
        ? existingUser.toObject()
        : { ...existingUser };
      userObj.permissions = payload.permissions;

      return {
        message: 'Email verified successfully',
        user: userObj,
        token,
        passwordHash: withPassword?.password ?? '',
      };
    }

    const pending = await this.pendingModel.findOne({ email: normalizedEmail });
    if (!pending) {
      throw new BadRequestException('Registration not found');
    }
    if (!pending.otp || pending.otp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }
    const now = new Date();
    if (!pending.otpExpiresAt || now > pending.otpExpiresAt) {
      throw new BadRequestException('OTP has expired');
    }

    const existingPhone = await this.userModel.findOne({
      phone: pending.phone,
    });
    if (existingPhone) {
      throw new BadRequestException(
        'Phone number associated with this registration is already in use',
      );
    }

    const createdUser = new this.userModel({
      firstName: pending.firstName,
      lastName: pending.lastName,
      phone: pending.phone,
      email: pending.email,
      password: pending.passwordHash,
      role: pending.role ?? UserRole.USER,
      permissions:
        pending.permissions && pending.permissions.length > 0
          ? pending.permissions
          : getPermissionsForRole(pending.role ?? UserRole.USER),
      isVerified: true,
    });

    try {
      await createdUser.save();
    } catch (error) {
      if (
        error.code === 11000 ||
        error.code === '11000' ||
        (error.message && error.message.includes('duplicate key error'))
      ) {
        throw new BadRequestException(
          'User with this email or phone already exists',
        );
      }
      throw error;
    }

    await this.pendingModel.deleteOne({ _id: pending._id });
    const payload = this.generateTokenPayload(createdUser);
    const token = this.jwtService.sign(payload);
    return {
      message: 'Email verified successfully',
      user: createdUser,
      token,
      passwordHash: pending.passwordHash,
    };
  }

  async resendOtp(email: string) {
    if (!email) {
      throw new BadRequestException('Email is required.');
    }

    const pending = await this.pendingModel.findOne({ email });
    const user = await this.userModel.findOne({ email });

    if (!user && !pending) {
      throw new NotFoundException('Registration not found');
    }

    if (user && user.isVerified) {
      throw new BadRequestException('User is already verified');
    }

    const newOtp = this.generateOtp().toString();
    const newExpiry = this.getOtpExpiryTime(10);

    if (pending) {
      pending.otp = newOtp;
      pending.otpExpiresAt = newExpiry;
      await pending.save();
      const html = `
        <p>Hello ${pending.firstName || ''},</p>
        <p>Your new verification code is: <b>${newOtp}</b></p>
        <p>This code will expire in 10 minutes.</p>
      `;
      const sent = await this.emailService.sendEmail(
        { email: pending.email },
        'Resend OTP: Verify your email',
        html,
      );
      if (!sent) {
        throw new BadRequestException('Failed to send verification email');
      }
      return {
        status: 'OTP_RESENT',
        message: 'A new verification code has been sent to your email',
      };
    }

    if (user && !user.isVerified) {
      user.otp = newOtp;
      user.otpExpiresAt = newExpiry;
      await user.save();
      const html = `
        <p>Hello ${user.firstName || ''},</p>
        <p>Your new verification code is: <b>${newOtp}</b></p>
        <p>This code will expire in 10 minutes.</p>
      `;
      const sent = await this.emailService.sendEmail(
        { email: user.email },
        'Resend OTP: Verify your email',
        html,
      );
      if (!sent) {
        throw new BadRequestException('Failed to send verification email');
      }
      return {
        status: 'OTP_RESENT',
        message: 'A new verification code has been sent to your email',
      };
    }

    throw new NotFoundException('Registration not found');
  }

  async register(
    createUserDto: CreateUserDto,
    requestor?: User,
  ): Promise<{ message: string }> {
    if (createUserDto.role && createUserDto.role !== UserRole.USER) {
      if (
        !requestor ||
        ![UserRole.ADMIN, UserRole.SUPERADMIN].includes(requestor.role)
      ) {
        throw new ForbiddenException(
          'You do not have permission to set this role',
        );
      }
    } else {
      // Force default role to USER if not provided or if it is USER (just to be safe)
      createUserDto.role = UserRole.USER;
    }

    const normalizedEmail = createUserDto.email.toLowerCase();
    const existingUser = await this.userModel.findOne({
      email: normalizedEmail,
    });
    if (existingUser) {
      throw new BadRequestException('This email already exists');
    }

    const existingPhone = await this.userModel.findOne({
      phone: createUserDto.phone,
    });
    if (existingPhone) {
      throw new BadRequestException('This phone number already exists');
    }

    const existingPending = await this.pendingModel.findOne({
      email: normalizedEmail,
    });
    if (existingPending) {
      await this.pendingModel.deleteOne({ _id: existingPending._id });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(
      createUserDto.password,
      saltRounds,
    );

    const otp = this.generateOtp().toString();
    const otpExpiresAt = this.getOtpExpiryTime(10);

    const pending = new this.pendingModel({
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      phone: createUserDto.phone,
      email: normalizedEmail,
      passwordHash: hashedPassword,
      role: createUserDto.role ?? UserRole.USER,
      permissions: createUserDto.permissions || [],
      otp,
      otpExpiresAt,
    });
    await pending.save();

    const html = `<p>Hello ${pending.firstName || ''}</p>
                <p>Your verification code is: <b>${otp}</b></p>
                <p>This code will expire in 10 minutes.</p>`;

    const emailSent = await this.emailService.sendEmail(
      { email: pending.email },
      'Verify your email',
      html,
    );
    if (!emailSent) {
      throw new BadRequestException('Failed to send verification email');
    }

    return {
      message:
        'OTP sent to email. Complete verification to create your account.',
    };
  }

  async forgetPassword(email: string) {
    if (!email) {
      throw new BadRequestException('Email not provided');
    }

    const user = await this.userModel.findOne({ email });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.isVerified) {
      throw new BadRequestException('Verify your email first');
    }

    const otp = this.generateOtp().toString();
    const otpExpiresAt = this.getOtpExpiryTime(15);

    const html = `
      <p>Hello ${user.firstName || ''},</p>
      <p>You requested to reset your password.</p>
      <p>Your OTP is: <strong>${otp}</strong></p>
      <p>This OTP will expire in 15 minutes.</p>
    `;

    const sent = await this.emailService.sendEmail(
      { email: user.email },
      'Reset your password',
      html,
    );

    if (!sent) {
      throw new BadRequestException('Failed to send OTP email');
    }

    user.otp = otp;
    user.otpExpiresAt = otpExpiresAt;

    await user.save();

    return {
      status: 'OTP_SENT',
      message: 'OTP has been sent to your email',
    };
  }

  private generateOtp(): number {
    return Math.floor(100000 + Math.random() * 900000);
  }

  private generateTokenPayload(user: User | UserDocument) {
    const payload: any = {
      email: user.email,
      sub: user._id?.toString(),
      role: user.role,
    };

    // Use custom permissions if available, otherwise fallback to role-based permissions
    if (user.permissions && user.permissions.length > 0) {
      payload.permissions = user.permissions;
    } else {
      payload.permissions = getPermissionsForRole(user.role);
    }

    return payload;
  }

  private getOtpExpiryTime(minutes: number): Date {
    const now = new Date();
    return new Date(now.getTime() + minutes * 60000);
  }

  async resetPasswordWithOTP(email: string, otp: string, newPassword: string) {
    if (!email || !otp || !newPassword) {
      throw new BadRequestException('Missing required fields');
    }

    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const now = new Date();
    if (!user.otpExpiresAt || user.otpExpiresAt < now || !user.otp) {
      throw new BadRequestException('OTP is invalid or has expired');
    }

    if (user.otp !== otp) {
      throw new BadRequestException('Invalid OTP');
    }

    const saltRounds = 10;
    user.password = await bcrypt.hash(newPassword, saltRounds);

    user.otp = null;
    user.otpExpiresAt = null;

    await user.save();

    return {
      status: 'SUCCESS',
      message: 'Your password changed successfully',
    };
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ user: any; token: string }> {
    const user = await this.validatePassword(email, password);
    if (!user) {
      this.logger.warn('Failed login attempt', {
        context: 'UserService.login',
        email,
      });
      throw new UnauthorizedException('Invalid email or password');
    }
    if (!user.isVerified) {
      throw new BadRequestException('User is not verified');
    }
    return this.buildAuthResponse(user);
  }

  async findAll(
    searchDto: FindAllDto,
    currentUserId?: string,
  ): Promise<User[]> {
    const query: any = {};

    if (currentUserId && currentUserId !== 'undefined') {
      query._id = { $ne: currentUserId };
    }

    if (searchDto.search && searchDto.search.trim()) {
      query.$or = [
        { firstName: { $regex: searchDto.search.trim(), $options: 'i' } },
        { lastName: { $regex: searchDto.search.trim(), $options: 'i' } },
      ];
    }

    if (searchDto.role) {
      query.role = searchDto.role;
    }

    const sortQuery: any = {};
    sortQuery[searchDto.sort] = searchDto.order === 'desc' ? -1 : 1;

    return this.userModel
      .find(query)
      .sort(sortQuery)
      .skip(searchDto.skip)
      .limit(searchDto.take)
      .exec();
  }

  async remove(id: string, requesterId: string): Promise<User> {
    if (requesterId === id) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    const requester = await this.findOne(requesterId);
    if (![UserRole.ADMIN, UserRole.SUPERADMIN].includes(requester.role)) {
      throw new ForbiddenException(
        'You do not have permission to delete users',
      );
    }

    const requestedUser = await this.findOne(id);
    if (
      [UserRole.ADMIN, UserRole.SUPERADMIN].includes(requestedUser.role) &&
      requester.role !== UserRole.SUPERADMIN
    ) {
      throw new ForbiddenException('You cannot delete admins');
    }

    const deletedUser = await this.userModel.findById(id).exec();
    if (!deletedUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    deletedUser.isDeleted = true;
    await deletedUser?.save();
    return deletedUser;
  }
}
