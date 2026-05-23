import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SeedService } from './database/seed/seed.service';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('Seed');
  try {
    const app = await NestFactory.createApplicationContext(AppModule);
    const seedService = app.get(SeedService);

    logger.log('🌱 Starting seeding...');
    const result = await seedService.seed();
    logger.log('✅ Seeding complete');
    logger.log(result);

    await app.close();
    process.exit(0);
  } catch (error) {
    logger.error('❌ Seeding failed', error);
    process.exit(1);
  }
}

bootstrap();
