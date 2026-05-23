import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { LoggerModule } from './common/logger/logger.module';
import { SeedModule } from './database/seed/seed.module';
import { HealthModule } from './health/health.module';
import { configValidationSchema } from './config/config.schema';
import { throttlerConfig } from './common/middleware/throttler.config';
import { UnitModule } from './unit/unit.module';
import { SpaceModule } from './space/space.module';
import { CatalogModule } from './catalog/catalog.module';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';
import { ReviewModule } from './review/review.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { UploadModule } from './common/upload/upload.module';
import { PortfolioModule } from './portfolio/portfolio.module';
import { DesignRequestModule } from './design-request/design-request.module';
import { ServicesModule } from './services/services.module';
import { ReservationsModule } from './reservations/reservations.module';
import { ComplaintsModule } from './complaints/complaints.module';
import { EmailModule } from './email/email.module';
import { CloudinaryModule } from './common/cloudinary/cloudinary.module';
import { AddressModule } from './address/address.module';
import { CouponModule } from './coupon/coupon.module';
import { ThreeDModule } from './three-d/three-d.module';
import { TipModule } from './tip/tip.module';
import { VideoModule } from './video/video.module';
import { BannerModule } from './banner/banner.module';
import { ContactModule } from './contact/contact.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: configValidationSchema,
      validationOptions: {
        allowUnknown: true,
        abortEarly: true,
      },
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: throttlerConfig,
      inject: [ConfigService],
    }),
    LoggerModule,
    DatabaseModule,
    UserModule,
    AuthModule,
    HealthModule,
    SeedModule,
    UnitModule,
    SpaceModule,
    CatalogModule,
    CartModule,
    OrderModule,
    ReviewModule,
    WishlistModule,
    UploadModule,
    PortfolioModule,
    DesignRequestModule,
    ServicesModule,
    ReservationsModule,
    ComplaintsModule,
    EmailModule,
    CloudinaryModule,
    AddressModule,
    CouponModule,
    ThreeDModule,
    TipModule,
    VideoModule,
    BannerModule,
    ContactModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
