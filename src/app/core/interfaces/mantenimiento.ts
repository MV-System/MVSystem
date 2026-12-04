import { NumberValueAccessor } from "@angular/forms";
import { ClienteRegistro } from "./cliente.interface";
import { DatePaging, Pagination } from "./pagination.interfaces";

export interface Accesorio {
    imei_Equipo?: string;
    id_Modelo: number;
    codigo?: string;
    descripcion_Accesorio: string;
    id_Almacen: number;
    cantidad: number;
    can_Max: number;
    can_Min: number;
    precio_Por_Mayor: number;
    precio_Detalle: number;
    costo_Equipo: number;
    cod_Barra?: number;
    disponible?: string;
    disponible_Detalle?: string;
    usuario: string;
}


/** Accesorio que ya existe con el mismo modelo y descripcion que el que se intenta registrar. */
export interface AccesorioCoincidencia {
    idAccesorio: number;
    descripcion: string;
    modelo: string;
    idAlmacen: number;
    almacen: string;
    cantidad: number;
    costoEquipo: number;
    precioPorMayor: number;
    precioDetalle: number;
    estado: string;
    codigoBarra?: number;
}

export interface AccesorioSumarRequest {
    idAccesorio: number;
    cantidad: number;
    usuario: string;
    actualizarPrecios: boolean;
    costoEquipo?: number;
    precioPorMayor?: number;
    precioDetalle?: number;
}

export interface AccesorioSumarRespuesta {
    idAccesorio: number;
    descripcion: string;
    cantidad: number;
    mensaje: string;
}

export interface AccesorioLista {
    descripcion_Accesorio: string;
    precio_Por_Mayor: number;
    precio_Detalle: number;
    cantidad: number;
}
export interface AccesorioFactura {
    codigo?: string;
    descripcion: string;
    cantidad: number;
    precio?: number;
    precio_Detalle?: number;
    precio_Por_Mayor?: number;
}
export interface DetallePago {
    ID_Tipo_Pago: number;
    Descripcion_Tipo_Pago?: string;
    Monto_Pago: number;
    Numero_Referencia?: string;
    Observacion?: string;
}

export interface FacturaRegistro {
    numeroFactura: number;
    idCliente: number;
    IdEmpresa:     string;
    IdSucursal:   string;
    // telefono:   number;
    idVendedor: number;
    idTipoFactura: number;
    idTipoPago: number;
    ncfTipoNumero: number;
    // ncfFiscal:number;
    fechaRegistro: string;
    fechaLimitePago: string;
    // accesorio: AccesorioFactura[];
    garantia: string;
    idAlmacen: number;
    nota?: string;
    // persona: number;
    empresa: string;
    RNC: string;

    descripcion: string;
    itbis: number;
    subTotal: number;
    total: number;
    abono: number;
    idTipoPagoAbono?: number | null;
    descuento: number;

    cantidadArticulos: number;
    detalleFacturaList: DetalleFacturaList[];
    usuario: string;

    Cliente?: ClienteRegistro;
    detallesPagos?: DetallePago[];
}
export interface FacturaRegistroRespuesta {
  factura?: any;
  mensaje?: string;
  advertencia?: string;
}
export interface DetalleFacturaList {
  cantidad: number;
  descripcion: string;
  numeroFactura: number;
  idEquipo: string;
  idTipo: number;
  idGarantia: number;
  subTotal: number;
  precio: number;
  descuento: number;
  total: number;
  fechaRegistro: string;
  //usuario: string;
  idVendedor: number; // Propiedad faltante
  idTipoFactura: number; // Propiedad faltante
  itbis: number; // Propiedad faltante
  Usuario: string; // Propiedad faltante
  editMode: boolean // Agregar la propiedad editMode aquí
  EquipoActual: string // Variable para almacenar el valor original
  EquipoNuevo: string // Variable para almacenar el valor nuevo
}

export interface FacturaEditaResponse {
  mensaje: string;  // La respuesta contiene una propiedad 'mensaje'
}

export interface NotaCreditoProveedor2Request {
  NumeroFacturaOrigen: number;
  IDsucursal: string;
  Usuario: string;
  Motivo?: string;
}

export interface NotaCreditoProveedor2Respuesta {
  numeroFactura?: number;
  ncf: string;
  /** APROBADA | PENDIENTE | RECHAZADA */
  estado?: 'APROBADA' | 'PENDIENTE' | 'RECHAZADA' | 'ANULADA';
  /** true si la factura quedó anulada por la nota de crédito */
  anulada?: boolean;
  mensaje: string;
}

export interface MarcaObjRetorno {
    iD_Marca: number;
    descripcion: string;
    mensaje: string;
}

export interface ModeloObjRetorno {
    iD_Modelo: number;
    descripcion: string;
    mensaje: string;
}

export interface EquipoObjRetorno {
    imei: string;
    modelo: string;
    marca: string;
    precioPorMayor: number;
    precioDetalle: number;
    disponible_Detalle: null;
    mensaje: string;
}

export interface FacturaConsulta {
    numeroFactura: number;
    nombres: string;
    apellidos: string;
    vendedor: string;
    tipoFactura: string;
    tipoPago: string;
    subTotal: number;
    descuento: number;
    itbis: number;
    abono: number;
    total: number;
    totalFacturado: number;
    totalItbis?: number;
    totalSinItbis?: number;
    montoRetencionTarjeta?: number;
    totalRetencionTarjeta?: number;
    nota: string;
    motivoAnulacion?: string | null;
    usuarioAnulacion?: string | null;
    fechaAnulacion?: string | null;
    fechaFacturacion: string;
    line: number;
    lastLine: number;
    totalRecord: number;
    telefono: number;
    rnc: number;
    ncf: number;
    ncfTipoNumero?: number;
    tipoComprobante?: string;
    almacen: string;
    idSucursal?: number;
}
export interface FacturaFilter extends DatePaging, Pagination {
    almacen: number;
    numeroFactura?: number;
    criterio: string;
    empresa: string;
    IdEmpresa: string;
    IdSucursal: string;
    ComprobanteCheck: number;
    EstadoFactura: string;
    IdVendedor: number;
    IdTipoPago?: number;
    Usuario: string;

}

export interface Articulo {
    cantidad: number;
    descripcion: string
    descuento: number;
    iD_Equipo: string;
    iD_Tipo: number;
    numero_Factura: number;
    precio: number;
    subTotal: number;
    total: number;
    itbis?: number;
}

export interface RebajaEquipoModel {
    NumeroFactura: number;
    imei: string;
    IDsucursal: string;
    Usuario: string;
    mensaje?: string;
}

export interface DetallePagoMixto {
  iD_Tipo_Pago: number;
  descripcion_Tipo_Pago: string;
  monto_Pago: number;
  numero_Referencia: string;
  observacion: string;
}


