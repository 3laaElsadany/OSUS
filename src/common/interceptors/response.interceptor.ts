import { Injectable, NestInterceptor } from '@nestjs/common';
import { map } from 'rxjs/internal/operators/map';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: any, next: any) {
    return next.handle().pipe(
      map((data: any) => ({
        code: context.switchToHttp().getResponse().statusCode,
        status: true,
        data: data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
