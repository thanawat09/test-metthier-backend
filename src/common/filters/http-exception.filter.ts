import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpExceptionBodyMessage,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { HttpResponse } from 'src/common/interfaces/http-response.interface';


@Catch()
export class HttpExceptionFilter implements ExceptionFilter {

  async catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string = 'Internal Server Error';
    let error: string = 'Error';


    // -------------------------
    // 1) NestJS HttpException
    // -------------------------
    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();
      statusCode = exception.getStatus();

      /**
       * HttpException.getResponse() สามารถเป็นได้ทั้ง:
       * - string
       * - object: { statusCode, message, error }
       */
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
        error = exception.name;
      } else if (typeof exceptionResponse === 'object') {
        const res = exceptionResponse as { message: HttpExceptionBodyMessage, error: string };
        message = String(res.message) ?? message;
        error = String(res.error) ?? exception.name;
      }
    }

    // -------------------------
    // 2) JavaScript Error
    // -------------------------
    else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    // -------------------------
    // 3) unknown error (string / number / object)
    // -------------------------
    else {
      message = String(exception);
      error = 'UnknownError';
      statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    const httpResponse: HttpResponse<unknown> = {
      message,
      error,
    };

    response.status(statusCode).json(httpResponse);

  }
}
