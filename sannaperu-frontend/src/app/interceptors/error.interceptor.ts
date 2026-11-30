import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const mensaje =
        err.status === 0
          ? 'No se pudo conectar con el servidor.'
          : err.status === 400
            ? 'Los datos enviados no son válidos.'
            : err.status === 404
              ? 'El recurso solicitado no existe.'
                : err.status === 409
                  ? 'Ese horario acaba de ocuparse. Elige otro turno.'
              : err.status >= 500
                ? 'Error en el servidor. Intente nuevamente.'
                : 'No se pudo completar la operación.';
      return throwError(() => new ApiError(err.status, mensaje));
    })
  );
