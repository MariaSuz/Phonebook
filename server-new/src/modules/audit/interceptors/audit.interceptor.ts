//Перехватчик роутера
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { AuditService } from '../audit.service';
import { AUDIT_KEY, AuditMetadata } from '../decorators/audit-action.decorator';
import { fixEncoding } from '../../../common/utils/encoding.util';
import type { AuditLogData } from '../interfaces/audit-log.interface';
import type { Request } from 'express';
import type { AuthUser } from '../../auth/interfaces/auth-user.interface';

type AuditResult = Record<string, unknown> & {
  id: AuditLogData['entityId'];
  fileName?: string | null;
  originalFileName?: string | null;
};

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(
    private readonly auditService: AuditService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const metadata = this.reflector.get<AuditMetadata>(
      AUDIT_KEY,
      context.getHandler(),
    );

    const request = context.switchToHttp().getRequest<
      Request<{ id: string }> & {
        user?: AuthUser;
        oldData?: AuditLogData['oldData'];
      }
    >();
    const user = request.user;

    return next.handle().pipe(
      tap({
        next: (result: AuditResult | AuditResult[]) => {
          if (metadata) {
            const isFile = metadata.entityType === 'file';
            const isDelete = metadata.action === 'DELETE';
            const oldData = request.oldData;
            const newData = Array.isArray(result)
              ? result.find((item) => item.id === oldData?.id)
              : result;
            this.auditService
              .log({
                userId: user?.userId || 0,
                userName: user?.userName || 'system',
                action: metadata.action,
                entityType: metadata.entityType,
                entityId: newData?.id || request.params.id,
                oldData: isFile ? undefined : oldData || undefined,
                newData: isDelete
                  ? undefined
                  : isFile
                    ? {
                        fileName: fixEncoding(
                          newData?.fileName || newData?.originalFileName,
                        ),
                      }
                    : newData || undefined,
              })
              .catch((err) => this.logger.error('Ошибка аудита', err));
          }
        },
        error: (err) => this.logger.error('Ошибка запроса', err),
      }),
    );
  }
}
