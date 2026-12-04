import { HttpClient, HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { APIURL } from "src/app/config/url";
import { TipoTelefono, MarcaEquipo, ModeloEquipo, Almacen, TipoFactura, TipoPago, TipoComprobante, AccesorioLista, Garantia, Desbloqueo, CondicionEquipo, Tecnologia, Suplidor, AsumeITBIS, CanalesLista, StatusTaller, Grupo, RncDgii } from '../interfaces/catalogo.interface';
import { Equipo } from "../interfaces/equipo.interface";



@Injectable({
  providedIn: 'root'
})

export class CatalogosService {
  constructor(private http: HttpClient) { }

   getCanalesLista(IdCanal?: number): Observable<CanalesLista[]> {
    return this.http.get<CanalesLista[]>(`${APIURL.Catalogos.canalesLista}?Id_Canal=` + IdCanal);
  }
  getTipoTelefonoLista(): Observable<TipoTelefono[]> {
    return this.http.get<TipoTelefono[]>(APIURL.Catalogos.tipoTelefonoLista);
  }
  getMarcasLista(): Observable<MarcaEquipo[]> {
    return this.http.get<MarcaEquipo[]>(APIURL.Catalogos.marcasLista);
  }
  getModeloByMarcaLista(idMarca?: number): Observable<ModeloEquipo[]> {
    return this.http.get<ModeloEquipo[]>(`${APIURL.Catalogos.modeloLista}?ID_Marca=` + idMarca);
  }
  getModeloLista(): Observable<ModeloEquipo[]> {
    return this.http.get<ModeloEquipo[]>(`${APIURL.Catalogos.modeloLista}`);
  }
  getAlmaceLista(): Observable<Almacen[]> {
    return this.http.get<Almacen[]>(APIURL.Catalogos.almacenLista);
  }
  getSucursales(): Observable<Almacen[]> {
    return this.http.get<Almacen[]>(APIURL.Catalogos.sucursales);
  }
  getTipoFacturaLista(): Observable<TipoFactura[]> {
    return this.http.get<TipoFactura[]>(APIURL.Catalogos.tipoFacturasLista);
  }
  getTipoPagoLista(): Observable<TipoPago[]> {
    return this.http.get<TipoPago[]>(APIURL.Catalogos.tipoPagoLista);
  }
  /**
   * Consulta un RNC o cédula en el listado de la DGII. Responde 404 si no está listado: es un resultado normal, por eso la
   * petición va 'silenciosa' (sin reintentos ni aviso automático) y quien llama decide qué mostrar.
   */
  getRncDgii(rnc: string): Observable<RncDgii> {
    return this.http.get<RncDgii>(`${APIURL.Catalogos.rncDgii}/${encodeURIComponent(rnc)}`, { headers: { 'X-Uso-Silencioso': '1' } });
  }
  getTipoComprobanteLista(): Observable<TipoComprobante[]> {
    return this.http.get<TipoComprobante[]>(APIURL.Catalogos.tipoComprobanteLista);
  }
  getAccesorioLista(sucu?: number): Observable<AccesorioLista[]> {
    return this.http.get<AccesorioLista[]>(`${APIURL.Catalogos.accesorioLista}?id_sucu=` + sucu);
  }
  getAsumeITBIS(): Observable<AsumeITBIS> {
    return this.http.get<AsumeITBIS>(APIURL.Catalogos.AsumeITBIS);
  }
  updateAsumeITBIS(asumeITBIS: string, usuario: string): Observable<any> {
    const payload = { AsumeITBIS: asumeITBIS, Usuario: usuario };
    return this.http.post<any>(`${APIURL.Catalogos.AsumeITBIS}/Actualizar`, payload);
  }
  getGarantiaLista(): Observable<Garantia[]> {
    return this.http.get<Garantia[]>(APIURL.Catalogos.garantiaLista);
  }
  getDesbloqueoLista(): Observable<Desbloqueo[]> {
    return this.http.get<Desbloqueo[]>(APIURL.Catalogos.desbloqueadoLista);
  }
  getCondicionEquipoLista(): Observable<CondicionEquipo[]> {
    return this.http.get<CondicionEquipo[]>(APIURL.Catalogos.condicionEquipoLista);
  }
  getTecnologiaLista(): Observable<Tecnologia[]> {
    return this.http.get<Tecnologia[]>(APIURL.Catalogos.tecnologiasComboLista);
  }
  getSuplidorLista(): Observable<Suplidor[]> {
    return this.http.get<Suplidor[]>(APIURL.Catalogos.suplidorComboLista);
  }
  getStatusTallerLista(): Observable<StatusTaller[]> {
    return this.http.get<StatusTaller[]>(APIURL.Catalogos.statusTallerLista);
  }
  getGruposLista(): Observable<Grupo[]> {
    return this.http.get<Grupo[]>(APIURL.Catalogos.gruposLista);
  }

  /** @param silencioso true: si no existe (404) no muestra el aviso global; quien llama decide qué hacer. */
  buscarEquipoDisponible(equipo: string, Id_Almacen: string, silencioso = false): Observable<Equipo> {
    // Usar HttpParams para manejar automáticamente la codificación de caracteres especiales
    const params = new HttpParams()
      .set('Equipo', equipo)        // ✅ Angular maneja automáticamente el & y otros caracteres especiales
      .set('Id_Almacen', Id_Almacen);

    const headers = silencioso ? { 'X-Uso-Silencioso': '1' } : undefined;
    return this.http.get<Equipo>(APIURL.Equipo.Consulta.EquipoDisponibleFT, { params, headers });
  }
}
