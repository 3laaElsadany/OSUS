import { Module } from '@nestjs/common';
import { WinstonModule } from 'nest-winston';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';

// winston-daily-rotate-file is CommonJS module - use require
const DailyRotateFile =
  require('winston-daily-rotate-file') as typeof import('winston-daily-rotate-file');

const consoleFormat = winston.format.printf(
  ({ timestamp, level, message, context, trace, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]`;

    if (context) {
      log += ` [${context}]`;
    }

    log += `: ${message}`;

    if (Object.keys(meta).length > 0 && meta.timestamp === undefined) {
      log += ` ${JSON.stringify(meta, null, 2)}`;
    }

    if (trace) {
      log += `\n${trace}`;
    }

    return log;
  },
);

const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json(),
);

@Module({
  imports: [
    WinstonModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const logLevel = configService.get<string>('LOG_LEVEL', 'debug');
        const logDir = configService.get<string>('LOG_DIR', 'logs');
        const nodeEnv = configService.get<string>('NODE_ENV', 'development');

        // Ensure logs directory exists
        if (!fs.existsSync(logDir)) {
          fs.mkdirSync(logDir, { recursive: true });
        }

        const transports: winston.transport[] = [
          // Console transport for all environments
          new winston.transports.Console({
            format: winston.format.combine(
              winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
              winston.format.errors({ stack: true }),
              winston.format.splat(),
              consoleFormat,
              winston.format.colorize({ all: true }),
            ),
          }),
        ];

        // File transports for production
        if (nodeEnv === 'production') {
          // Combined log file
          transports.push(
            new DailyRotateFile({
              filename: path.join(logDir, 'combined-%DATE%.log'),
              datePattern: 'YYYY-MM-DD',
              maxSize: '20m',
              maxFiles: '14d',
              format: fileFormat,
              level: 'info',
            }),
          );

          // Error log file
          transports.push(
            new DailyRotateFile({
              filename: path.join(logDir, 'error-%DATE%.log'),
              datePattern: 'YYYY-MM-DD',
              maxSize: '20m',
              maxFiles: '30d',
              format: fileFormat,
              level: 'error',
            }),
          );

          // Debug log file (only in development)
        } else {
          transports.push(
            new DailyRotateFile({
              filename: path.join(logDir, 'debug-%DATE%.log'),
              datePattern: 'YYYY-MM-DD',
              maxSize: '20m',
              maxFiles: '7d',
              format: fileFormat,
              level: 'debug',
            }),
          );
        }

        return {
          level: logLevel,
          transports,
          exitOnError: false,
        };
      },
      inject: [ConfigService],
    }),
  ],
  exports: [WinstonModule],
})
export class LoggerModule {}
