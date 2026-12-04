import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APIURL } from 'src/app/config/url';
import { UtilidadAbonoDetalle, Utilidades, utilidadesFiltros } from '../interfaces/utilidades.interface';

@Injectable({
  providedIn: 'root'
})
export class UtilidadesService {

  constructor(private http: HttpClient) {}
  //GET'S
  // GetUtilidades(utilidades: utilidadesFiltros): Observable<Utilidades[]> {
  //   return this.http.get<Utilidades[]>(APIURL.Utilidades.GetUtilidades, { params: utilidades });
  // }

  GetUtilidades(facturaReq: utilidadesFiltros){
    let queryParams = new HttpParams();

    queryParams = queryParams.append("FI", facturaReq.FI)
    queryParams = queryParams.append("FF", facturaReq.FF)
    queryParams = queryParams.append("sucursal", facturaReq.sucursal)
    if (facturaReq.vendedor && facturaReq.vendedor > 0) {
      queryParams = queryParams.append("vendedor", facturaReq.vendedor)
    }
    return this.http.get<Utilidades>(`${APIURL.Utilidades.GetUtilidades}`,{  params: queryParams })

  }

  GetDetalleAbonos(facturaReq: utilidadesFiltros): Observable<UtilidadAbonoDetalle[]> {
    let params = new HttpParams()
      .set('FI', facturaReq.FI)
      .set('FF', facturaReq.FF)
      .set('sucursal', String(facturaReq.sucursal));
    if (facturaReq.vendedor && facturaReq.vendedor > 0) {
      params = params.set('vendedor', String(facturaReq.vendedor));
    }

    return this.http.get<UtilidadAbonoDetalle[]>(APIURL.Utilidades.GetDetalleAbonos, { params });
  }

}
