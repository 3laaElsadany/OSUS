import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),
  API_PREFIX: Joi.string().default('api'),

  // MongoDB
  MONGO_URI: Joi.string().required(),
  MONGO_DB_NAME: Joi.string().optional(),

  // JWT
  JWT_SECRET: Joi.string().required().min(32),
  JWT_EXPIRES_IN: Joi.string().default('24h'),

  // CORS
  CORS_ORIGINS: Joi.string().default('*'),

  // Rate Limiting
  RATE_LIMIT_TTL: Joi.number().default(60),
  RATE_LIMIT_MAX: Joi.number().default(100),

  // Logging
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'debug')
    .default('debug'),
  LOG_DIR: Joi.string().default('logs'),

  // Swagger
  SWAGGER_ENABLED: Joi.boolean().default(true),

  // Application
  APP_NAME: Joi.string().default('OSUS API'),
  SEED_ON_BOOT: Joi.boolean().default(false),

  // 3D Generation API
  THREE_D_API_URL: Joi.string()
    .uri()
    .default('http://127.0.0.1:8000/generate-3d'),
});
