import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let stack: string | undefined;

    // Handle HTTP exceptions
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const responseObj = exceptionResponse as any;
        message = Array.isArray(responseObj.message)
          ? responseObj.message.join(', ')
          : responseObj.message || exception.message;
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      stack = exception.stack;
    }

    // Handle MongoDB duplicate key errors
    if (message.includes('duplicate key error') || message.includes('E11000')) {
      status = HttpStatus.CONFLICT;
      message = 'Duplicate key error: A record with this value already exists.';
    }

    // Handle MongoDB validation errors
    if (message.includes('validation failed')) {
      status = HttpStatus.BAD_REQUEST;
    }

    // Log error details
    const errorDetails = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
      ...(process.env.NODE_ENV !== 'production' && stack ? { stack } : {}),
    };

    if (status >= 500) {
      this.logger.error('Internal Server Error', {
        ...errorDetails,
        exception: exception.name,
      });
    } else if (status >= 400) {
      this.logger.warn('Client Error', errorDetails);
    }

    response.status(status).json({
      code: status,
      status: false,
      timestamp: errorDetails.timestamp,
      path: errorDetails.path,
      message,
      ...(process.env.NODE_ENV !== 'production' && stack ? { stack } : {}),
    });
  }
}
