import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuditService } from '../../modules/audit/audit.service';
import {
  AuditAction,
  AuditStatus,
  EntityType,
  HttpMethod,
} from '../../modules/audit/entities/audit-log.entity';

/**
 * Audit Log Interceptor
 * Automatically logs all POST, PUT, PATCH, DELETE requests
 * Captures user actions, data changes, and request metadata
 */
@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditLogInterceptor.name);

  // PHI-related endpoints that should be marked as HIPAA relevant
  private readonly hipaaRelevantPaths = [
    '/patients',
    '/medical-history',
    '/treatments',
    '/documents',
    '/claims',
    '/invoices',
  ];

  // Endpoints to exclude from audit logging
  private readonly excludedPaths = [
    '/auth/login',
    '/auth/refresh',
    '/health',
    '/metrics',
  ];

  constructor(private readonly auditService: AuditService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Only log mutation operations (POST, PUT, PATCH, DELETE)
    const method = request.method;
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      return next.handle();
    }

    // Check if path should be excluded
    const path = request.route?.path || request.url;
    if (this.isExcludedPath(path)) {
      return next.handle();
    }

    // Extract user information from request
    const user = request.user;
    const userId = user?.id;
    const userEmail = user?.email;
    const userRole = user?.role?.name;

    // Extract request metadata
    const ipAddress = this.getClientIp(request);
    const userAgent = request.headers['user-agent'];
    const endpoint = `${request.method} ${path}`;

    // Determine action based on HTTP method
    const action = this.mapHttpMethodToAction(method, path);

    // Determine entity type from path
    const entityType = this.extractEntityType(path);

    // Check if this is a HIPAA-relevant operation
    const isHipaaRelevant = this.isHipaaRelevantPath(path);

    // Capture request body (old values for updates)
    const requestBody = request.body;

    // Entity ID (if available in params)
    const entityId = request.params?.id || requestBody?.id;

    const startTime = Date.now();

    return next.handle().pipe(
      tap(async (data) => {
        // Success case
        try {
          const duration = Date.now() - startTime;

          await this.auditService.log({
            userId,
            userEmail,
            userRole,
            action,
            entityType,
            entityId,
            httpMethod: method as HttpMethod,
            endpoint,
            ipAddress,
            userAgent,
            oldValues: method === 'PUT' || method === 'PATCH' ? requestBody : undefined,
            newValues: method === 'POST' || method === 'PUT' || method === 'PATCH' ? data : undefined,
            status: AuditStatus.SUCCESS,
            isHipaaRelevant,
            metadata: {
              duration,
              statusCode: response.statusCode,
            },
          });
        } catch (error) {
          this.logger.error(`Failed to create audit log: ${error.message}`, error.stack);
        }
      }),
      catchError((error) => {
        // Error case
        this.auditService
          .log({
            userId,
            userEmail,
            userRole,
            action,
            entityType,
            entityId,
            httpMethod: method as HttpMethod,
            endpoint,
            ipAddress,
            userAgent,
            oldValues: method === 'PUT' || method === 'PATCH' ? requestBody : undefined,
            status: AuditStatus.ERROR,
            errorMessage: error.message || 'Unknown error',
            isHipaaRelevant,
            metadata: {
              duration: Date.now() - startTime,
              statusCode: error.status || 500,
              errorStack: error.stack,
            },
          })
          .catch((auditError) => {
            this.logger.error(
              `Failed to create error audit log: ${auditError.message}`,
              auditError.stack,
            );
          });

        return throwError(() => error);
      }),
    );
  }

  /**
   * Map HTTP method to audit action
   */
  private mapHttpMethodToAction(method: string, path: string): AuditAction {
    // Check for specific actions in path
    if (path.includes('/approve')) return AuditAction.APPROVE;
    if (path.includes('/reject')) return AuditAction.REJECT;
    if (path.includes('/submit')) return AuditAction.SUBMIT;
    if (path.includes('/cancel')) return AuditAction.CANCEL;
    if (path.includes('/archive')) return AuditAction.ARCHIVE;
    if (path.includes('/restore')) return AuditAction.RESTORE;
    if (path.includes('/share')) return AuditAction.SHARE;
    if (path.includes('/download')) return AuditAction.DOWNLOAD;
    if (path.includes('/upload')) return AuditAction.UPLOAD;
    if (path.includes('/export')) return AuditAction.EXPORT;
    if (path.includes('/import')) return AuditAction.IMPORT;

    // Default actions based on HTTP method
    switch (method) {
      case 'POST':
        return AuditAction.CREATE;
      case 'PUT':
      case 'PATCH':
        return AuditAction.UPDATE;
      case 'DELETE':
        return AuditAction.DELETE;
      default:
        return AuditAction.OTHER;
    }
  }

  /**
   * Extract entity type from request path
   */
  private extractEntityType(path: string): EntityType {
    if (path.includes('/patients')) return EntityType.PATIENT;
    if (path.includes('/doctors')) return EntityType.DOCTOR;
    if (path.includes('/users')) return EntityType.USER;
    if (path.includes('/treatments')) return EntityType.TREATMENT;
    if (path.includes('/invoices')) return EntityType.INVOICE;
    if (path.includes('/claims')) return EntityType.CLAIM;
    if (path.includes('/proposals')) return EntityType.PROPOSAL;
    if (path.includes('/documents')) return EntityType.DOCUMENT;
    if (path.includes('/hospital')) return EntityType.HOSPITAL;
    if (path.includes('/credentials')) return EntityType.CREDENTIAL;
    if (path.includes('/medical-history')) return EntityType.MEDICAL_HISTORY;
    if (path.includes('/roles')) return EntityType.ROLE;
    if (path.includes('/permissions')) return EntityType.PERMISSION;

    return EntityType.OTHER;
  }

  /**
   * Check if path is HIPAA relevant
   */
  private isHipaaRelevantPath(path: string): boolean {
    return this.hipaaRelevantPaths.some((hipaaPath) => path.includes(hipaaPath));
  }

  /**
   * Check if path should be excluded from audit logging
   */
  private isExcludedPath(path: string): boolean {
    return this.excludedPaths.some((excludedPath) => path.includes(excludedPath));
  }

  /**
   * Extract client IP address from request
   */
  private getClientIp(request: any): string {
    return (
      request.headers['x-forwarded-for']?.split(',')[0] ||
      request.headers['x-real-ip'] ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      request.ip ||
      'unknown'
    );
  }
}
