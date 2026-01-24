import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { classToPlain } from 'class-transformer';

export interface Response<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

/**
 * Transform Interceptor
 * Wraps all responses in a standardized format
 * { success: true, data: {...}, timestamp: "..." }
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data: classToPlain(data) as T,
        timestamp: new Date().toISOString(),
      })),
    ) as Observable<Response<T>>;
  }
}
