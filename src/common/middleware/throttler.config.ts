import { ConfigService } from '@nestjs/config';
import { ThrottlerModuleOptions } from '@nestjs/throttler';

export const throttlerConfig = (
  configService: ConfigService,
): ThrottlerModuleOptions => ({
  throttlers: [
    {
      ttl: configService.get<number>('RATE_LIMIT_TTL', 60) * 1000, // Convert to milliseconds
      limit: configService.get<number>('RATE_LIMIT_MAX', 100),
    },
  ],
});
