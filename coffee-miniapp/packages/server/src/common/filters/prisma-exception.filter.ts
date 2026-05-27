import { ExceptionFilter, Catch, ArgumentsHost, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '@prisma/client';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = '数据库操作错误';

    switch (exception.code) {
      case 'P2002':
        status = HttpStatus.CONFLICT;
        message = '数据已存在，唯一约束冲突';
        break;
      case 'P2025':
        status = HttpStatus.NOT_FOUND;
        message = '数据不存在';
        break;
      case 'P2003':
        status = HttpStatus.BAD_REQUEST;
        message = '关联数据不存在';
        break;
    }

    response.status(status).json({
      code: status * 100,
      message,
      data: null,
      timestamp: new Date().toISOString(),
    });
  }
}
