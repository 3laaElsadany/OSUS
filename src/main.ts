import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { SeedService } from './database/seed/seed.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  const configService = app.get(ConfigService);
  const logger = app.get(WINSTON_MODULE_NEST_PROVIDER);

  // Security: Helmet
  app.use(helmet());

  app.enableCors({
    origin: true,
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  // Use Winston logger
  app.useLogger(logger);

  // Enable validation globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(new ResponseInterceptor());

  const apiPrefix = configService.get<string>('API_PREFIX', 'api');
  app.setGlobalPrefix(apiPrefix);

  // Configure Swagger only if enabled
  const swaggerEnabled = configService.get<boolean>('SWAGGER_ENABLED', true);
  if (swaggerEnabled) {
    const appName = configService.get<string>('APP_NAME', 'OSUS API');
    const config = new DocumentBuilder()
      .setTitle(appName)
      .setDescription('OSUS - Home Finishes and Budgeting API Documentation')
      .setVersion('1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        filter: true,
        showRequestHeaders: true,
      },
      customSiteTitle: `${appName} API Docs`,
    });
  }

  const port = configService.get<number>('PORT', 3000);
  const nodeEnv = configService.get<string>('NODE_ENV', 'development');
  const seedOnBoot = configService.get<boolean>('SEED_ON_BOOT', false);

  // Run Database Seeding
  if (seedOnBoot) {
    try {
      const seedService = app.get(SeedService);
      await seedService.seed();
      logger.log('🌱 Database seeding completed', 'Bootstrap');
    } catch (error) {
      logger.error('❌ Database seeding failed', error.stack, 'Bootstrap');
    }
  } else {
    logger.log(
      '⏭️ Skipping database seeding (SEED_ON_BOOT=false)',
      'Bootstrap',
    );
  }

  await app.listen(port);

  logger.log(
    `🚀 Application is running on: http://localhost:${port}`,
    'Bootstrap',
  );
  logger.log(`📝 Environment: ${nodeEnv}`, 'Bootstrap');
  if (swaggerEnabled) {
    logger.log(
      `📚 Swagger documentation: http://localhost:${port}/${apiPrefix}/docs`,
      'Bootstrap',
    );
  }
  logger.log(
    `💚 Health check: http://localhost:${port}/${apiPrefix}/health`,
    'Bootstrap',
  );
}
bootstrap();
