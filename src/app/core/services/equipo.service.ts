import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from '@angular/common/http';
import {
  EquipoDisponibleParam,
    EquipoVendido,
    EquipoVendidoFilter,
    EquipoTransferencia,
    EquipoAlmacenTransferir,
    EquipoTransferenciaReporte,
    filterEquipos,
    EquipoDisponible,
    EquipoAlmacenTransferirArrayRetorno,
} from '../interfaces/equipo.interface';
import { APIURL } from "src/app/config/url";
import { Observable } from 'rxjs';
import { EquipoRecepcionConsulta, DefaultFilter } from '../interfaces/equipo.interface';
import { DashboardEquipoLentoResumen, DashboardTopModeloResumen } from '../interfaces/dashboard-ia.interface';

@Injectable({
    providedIn:'root'
})
export class EquipoService{

    constructor(private http: HttpClient) {}
    //GET'S


     getEquipoDisponible( EquipoDisponible:EquipoDisponibleParam):Observable<EquipoDisponible[]>{
        // Usar HttpParams para manejar automáticamente la codificación de caracteres especiales
        const params = new HttpParams()
            .set('Almacen', EquipoDisponible.almacen.toString())
            .set('suplidor', EquipoDisponible.suplidor || '')
            .set('imei', EquipoDisponible.imei || '') // ✅ Angular maneja automáticamente el & y otros caracteres especiales
            .set('modelo', EquipoDisponible.modelo || '')
            .set('grupo', EquipoDisponible.grupo || '')
            .set('marca', EquipoDisponible.marca ? EquipoDisponible.marca.toString() : '')
            .set('pageIndex', EquipoDisponible.pageIndex.toString())
            .set('pageSize', EquipoDisponible.pageSize.toString())
            .set('fechaInicio', EquipoDisponible.fechaInicio || '')
            .set('fechaFinal', EquipoDisponible.fechaFinal || '');

        return this.http.get<EquipoDisponible[]>(APIURL.Equipo.Consulta.EquipoDisponible, { params });
    }
    getEquipoVendido( EquipoVendido: EquipoVendidoFilter):Observable<EquipoVendido[]>{
        const search =
        'Almacen='+
        EquipoVendido.almacen +
        '&suplidor='+
        EquipoVendido.suplidor +
        '&telefono='+
        EquipoVendido.telefono +
        '&imei='+
        EquipoVendido.imei +
        '&vendedor='+
        EquipoVendido.vendedor +
        '&fechaRegistro='+
        EquipoVendido.fechaRegistro +
        '&modelo='+
        EquipoVendido.ID_Modelo +
        '&grupo='+
        (EquipoVendido.grupo ?? '') +
        '&pageIndex='+
        EquipoVendido.pageIndex +
        '&pageSize=' +
        EquipoVendido.pageSize +
        '&fechaInicio=' +
        EquipoVendido.fechaInicio +
        '&fechaFinal='+
        EquipoVendido.fechaFinal +
        '&fechaInicioFactura=' +
        EquipoVendido.fechaInicioFactura +
        '&fechaFinalFactura='+
        EquipoVendido.fechaFinalFactura ;
        return this.http.get<EquipoVendido[]>(`${APIURL.Equipo.Consulta.EquipoVendido}?`+ search)
    }

    // NUEVO: Método para obtener TODOS los equipos vendidos para insights (sin paginación)
    getEquipoVendidoParaInsights(EquipoVendido: EquipoVendidoFilter): Observable<EquipoVendido[]> {
        const search =
        'Almacen='+
        EquipoVendido.almacen +
        '&suplidor='+
        EquipoVendido.suplidor +
        '&telefono='+
        EquipoVendido.telefono +
        '&imei='+
        EquipoVendido.imei +
        '&vendedor='+
        EquipoVendido.vendedor +
        '&fechaRegistro='+
        EquipoVendido.fechaRegistro +
        '&modelo='+
        EquipoVendido.ID_Modelo +
        '&grupo='+
        (EquipoVendido.grupo ?? '') +
        '&pageIndex=1' +           // Siempre página 1
        '&pageSize=999999' +       // Tamaño muy grande para traer todos
        '&fechaInicio=' +
        EquipoVendido.fechaInicio +
        '&fechaFinal='+
        EquipoVendido.fechaFinal +
        '&fechaInicioFactura=' +
        EquipoVendido.fechaInicioFactura +
        '&fechaFinalFactura='+
        EquipoVendido.fechaFinalFactura;

        return this.http.get<EquipoVendido[]>(`${APIURL.Equipo.Consulta.EquipoVendido}?`+ search)
    }
    // ===== Dashboard (Fase 3): widgets agrupados en la base =====
    getDashboardTopModelos(fechaInicioFactura: string, fechaFinalFactura: string, limite: number, almacen: number = 4): Observable<DashboardTopModeloResumen[]> {
        const params = new HttpParams()
            .set('fechaInicioFactura', fechaInicioFactura || '')
            .set('fechaFinalFactura', fechaFinalFactura || '')
            .set('almacen', String(almacen))
            .set('limite', String(limite));
        return this.http.get<DashboardTopModeloResumen[]>(APIURL.Equipo.Consulta.DashboardTopModelos, { params });
    }
    getDashboardTopModelosDetalle(modelo: string, fechaInicioFactura: string, fechaFinalFactura: string, almacen: number = 4): Observable<EquipoVendido[]> {
        const params = new HttpParams()
            .set('modelo', modelo || '')
            .set('fechaInicioFactura', fechaInicioFactura || '')
            .set('fechaFinalFactura', fechaFinalFactura || '')
            .set('almacen', String(almacen));
        return this.http.get<EquipoVendido[]>(APIURL.Equipo.Consulta.DashboardTopModelosDetalle, { params });
    }
    /** ahora: fecha y hora local del navegador (yyyy-MM-ddTHH:mm:ss); los dias en inventario se cuentan hasta ese momento. */
    getDashboardEquiposLentos(ahora: string, limite: number, almacen: number = 4): Observable<DashboardEquipoLentoResumen[]> {
        const params = new HttpParams()
            .set('ahora', ahora)
            .set('almacen', String(almacen))
            .set('limite', String(limite));
        return this.http.get<DashboardEquipoLentoResumen[]>(APIURL.Equipo.Consulta.DashboardEquiposLentos, { params });
    }
    getDashboardEquiposLentosDetalle(modelo: string, almacen: number = 4): Observable<EquipoDisponible[]> {
        const params = new HttpParams()
            .set('modelo', modelo || '')
            .set('almacen', String(almacen));
        return this.http.get<EquipoDisponible[]>(APIURL.Equipo.Consulta.DashboardEquiposLentosDetalle, { params });
    }
    GetTransferenciaEquipos(Sucursal_Salida: number,Sucursal_Destino: number,FechaInicio: string,FechaFinal: string):Observable<EquipoAlmacenTransferirArrayRetorno[]>{
      const search =
      'Sucursal_Salida='+
     Sucursal_Salida +
      '&Sucursal_Destino='+
      Sucursal_Destino +
      '&FechaInicio='+
      FechaInicio +
      '&FechaFinal='+
      FechaFinal

      return this.http.get<EquipoAlmacenTransferirArrayRetorno[]>(`${APIURL.Equipo.Consulta.EquipoTransferenciasConsulta}?`+ search)
  }
  GetDetalleTransferenciaEquipos(IDTransferencia: number):Observable<EquipoAlmacenTransferirArrayRetorno[]>{
    const search =
    '&IdTransferencia='+
    IDTransferencia

    return this.http.get<EquipoAlmacenTransferirArrayRetorno[]>(`${APIURL.Equipo.Consulta.EquipoTransferenciasDetalleConsulta}?`+ search)
}
    getEquipoByImei(imei: string):Observable<EquipoTransferencia>{
        // Usar HttpParams para manejar automáticamente la codificación de caracteres especiales
        const params = new HttpParams().set('imei', imei); // ✅ Angular maneja automáticamente el & y otros caracteres especiales

        return this.http.get<EquipoTransferencia>(APIURL.Equipo.Consulta.EquipoTransferencia, { params });
    }
    getTransferenciaId():Observable<number>{
        return this.http.get<number>(APIURL.Equipo.Consulta.EquipoTransferenciaId);
    }

    getEquiposRecibidos(criterio: string, filtro:DefaultFilter): Observable<EquipoRecepcionConsulta[]>{
        const {pageIndex,pageSize,fechaInicio,fechaFinal} = filtro;
        return this.http.get<EquipoRecepcionConsulta[]>
        (`${APIURL.Equipo.Consulta.EquiposRecibidos}${criterio}&pageIndex=${pageIndex}&pageSize=${pageSize}&fechaInicio=${fechaInicio}&fechaFinal=${fechaFinal}`)
    }

    getEquiposRecibidosReporte(criterio: string, filtro:DefaultFilter): Observable<Blob>{
        const {pageIndex,pageSize,fechaInicio,fechaFinal} = filtro;
        return this.http.get<Blob>(`${APIURL.Equipo.Accion.EquipoRecibidosReporte}${criterio}&pageIndex=${pageIndex}&pageSize=${pageSize}&fechaInicio=${fechaInicio}&fechaFinal=${fechaFinal}`,
                                    {
                                        responseType: 'blob' as 'json'
                                    })
    }
    getEquipoReparadoReporte(idReparacion: number, idEmpresa: string, idSucursal: string): Observable<Blob> {
  return this.http.get(`${APIURL.Equipo.Accion.EquipoReparadoReporte}?idReparacion=${idReparacion}&idEmpresa=${idEmpresa}&idSucursal=${idSucursal}`, { responseType: 'blob' });
}
    //POST's
    postEquipoDisponible(Equipo: filterEquipos): Observable<any>{
        return this.http.post<any>(APIURL.Equipo.Inserta.EquipoDisponibleReporteInserta, Equipo,{
            responseType: 'blob' as 'json'
          });
    }
    postEquipoVendido(Equipo: EquipoVendidoFilter): Observable<any>{
        return this.http.post<any>(APIURL.Equipo.Inserta.EquipoVendidoReporteInserta, Equipo,{
            responseType: 'blob' as 'json'
          });
    }
    postEquipoTransferencia(Equipo: EquipoTransferenciaReporte): Observable<any>{
        return this.http.post<any>(APIURL.Equipo.Inserta.EquipoTransferenciaReporteInserta, Equipo,{
            responseType: 'blob' as 'json'
          });
    }
    postTransferenciaEquipo(equipo: EquipoAlmacenTransferir): Observable<EquipoAlmacenTransferir> {
      return this.http.post<EquipoAlmacenTransferir>(APIURL.Equipo.Inserta.EquipoTransferenciaInserta, equipo);
    }
}
