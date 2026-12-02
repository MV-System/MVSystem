import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { HandleErrorsResponseService } from 'src/app/services/handle-errors-response.service';

/** Errores que pueden resolverse solos al repetir: sin conexion (0) o servidor/pasarela no disponible. */
const ESTADOS_TRANSITORIOS = [0, 502, 503, 504];

@Injectable()
export class ErrorHandlerInterceptor implements HttpInterceptor {
    constructor(private handleErrorsResponseService:HandleErrorsResponseService){}

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

        // Solo reintentar en peticiones GET de consulta, UNA vez y solo ante errores transitorios
        // (red o 502/503/504). Un 400/401/403/404/500 es determinista: repetirlo solo vuelve a ejecutar el SP.
        // Los reportes PDF de recibo de abono no se reintentan.
        const normalizedUrl = (req.urlWithParams || req.url || '').toLowerCase();
        const isReciboAbonoReport = normalizedUrl.includes('/clientesreporte/reciboabono');
        const retryCount = req.method === 'GET' && !isReciboAbonoReport ? 1 : 0;

        // El registro de uso del sistema nunca debe mostrar avisos ni cerrar la sesion
        if (req.headers.has('X-Uso-Silencioso')) {
            return next.handle(req);
        }

        const enviar = (intentosRestantes: number): Observable<HttpEvent<any>> =>
            next.handle(req).pipe(
                catchError((error: HttpErrorResponse) =>
                    intentosRestantes > 0 && ESTADOS_TRANSITORIOS.includes(error?.status)
                        ? enviar(intentosRestantes - 1)
                        : throwError(error))
            );

        return enviar(retryCount).pipe(
            catchError((error : HttpErrorResponse)=>this.handleErrorsResponseService.handleError(error))
          );

    }
}
