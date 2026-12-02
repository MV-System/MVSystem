import { environment } from '../../environments/environment';

let API = environment.api;
export let APIURL = {
    //Mantenimiento:{

    Accesorio: {
        Inserta: {
            AccesorioInserta: API + 'Accesorios/Accesorio_Insert',
            AccesorioSumarExistencia: API + 'Accesorios/Accesorio_Sumar_Existencia',
        },
        Consulta: {
            Accesorio: API + 'Accesorios/GetAccesorios',
            AccesorioById: API + 'Accesorios/GetAccesorioById',
            AccesorioMovimientos: API + 'Accesorios/Accesorio_Movimientos',
            AccesorioCoincidencias: API + 'Accesorios/Accesorio_Coincidencias',
            AccesorioVendidos: API + 'Accesorios/GetAccesoriosVendidos',
        },
        Edita:{
            AccesorioEdita: API + 'Accesorios/PutAccesorio',
        }
    },
    Cotizacion:{
        Consulta:{
            Cotizaciones: API + 'Cotizacion/Consulta',
            CotizacionDetalle: API + 'Cotizacion/Detalle',
            CotizacionReimpresion: API + 'FacturacionReporte/ReportCotizacionConsulta',
            CotizacionFacturaConsulta: API + 'Cotizacion/GetCotizacionFacturaConsulta',
            DetalleCotizacionConsulta: API + 'Cotizacion/GetDetalleCotizacionConsulta',
            CotizacionCancelar: API + 'Cotizacion/Cancelar',
        }
    },
    Factura: {
        Inserta: {
            FacturaInserta: API + 'Factura/PostFactura',
            FacturaReporteConsulta: API + 'FacturacionReporte/ReportFacturaConsulta',
            FacturacionReporte: API + 'FacturacionReporte/RptFactura',
            FacturaReporte: API + 'FacturacionReporte/ReportFactura',
            FacturaReporteMini: API + 'FacturacionReporte/ReportFacturaMini',
            ReportCotizacion: API + 'FacturacionReporte/ReportCotizacion',
            AnulaFactura: API + 'Factura/PostAnulaFactura',
            NotaCredito: API + 'NotaCredito/PostNotaCredito',
            NotaCreditoReporte: API + 'NotaCredito/ReportNotaCredito',
        },
        Consulta:{
            Facturas: API + 'Factura/GetFacturas',
            DetalleFactura: API + 'Factura/GetDetalleFactura',
            GetDesglosePagos: API + 'Factura/GetDesglosePagos',
            FacturaNumero: API + 'Factura/GetFacturaNumeroUltimo',
        },
        Actualiza:{
          DetalleFactura: API + 'Factura/EditaDetalleFactura',
          DetalleFacturaRebajaEquipo: API + 'Factura/DetalleFacturaRebajaEquipo',
        },
        Reporte:{
            CierreCaja: API + 'FacturacionReporte/CierreCajaReport',
        }
    },
    Equipo: {
        Inserta: {
            EquipoInserta: API + 'Equipos/Equipo_Insert',
            EquipoDisponibleReporteInserta: API + 'EquipoReporte/EquipoDisponibleReporte/GetEquiposDisponible',
            EquipoVendidoReporteInserta: API + 'EquipoReporte/EquipoVendidoReporte/GetEquiposVendidos',
            EquipoTransferenciaReporteInserta: API + 'EquipoReporte/EquipoTransferenciaReporte',
            EquipoTransferenciaInserta: API + 'Equipos/PostEquipoTransferencia',
            EquipoRecepcion: API + 'Equipos/RecepcionEquipos',
            EquipoInsertaReparacion: API + 'Equipos/PostReparacionEquipo'
        },
        Consulta: {
            EquipoNumeroRegistro: API + 'Equipos/Numero_Registro',
            EquipoDisponible: API + 'Equipos/GetEquiposDisponible',
            EquipoDisponibleFT: API + 'Equipos/Equipo_Busca_Disponible',
            EquipoBuscaDisponible: API + 'Equipos',
            EquipoVendido: API + 'Equipos/GetEquiposVendidos',
            // Dashboard (Fase 3): widgets agrupados en la base; el detalle se pide al abrirlo
            DashboardTopModelos: API + 'Equipos/Dashboard/TopModelos',
            DashboardTopModelosDetalle: API + 'Equipos/Dashboard/TopModelosDetalle',
            DashboardEquiposLentos: API + 'Equipos/Dashboard/EquiposLentos',
            DashboardEquiposLentosDetalle: API + 'Equipos/Dashboard/EquiposLentosDetalle',
            EquipoTransferenciasConsulta: API + 'Equipos/GetTransferenciaEquipos',
            EquipoTransferenciasDetalleConsulta: API + 'Equipos/GetDetalleTransferenciaEquipos',
            EquipoModificarEstatus: API + 'Equipos/GetEquipoPreciosEstatusByImei',
            EquipoTransferencia: API + 'Equipos/GetEquipoByImei',
            EquipoTransferenciaId: API + 'Equipos/GetEquipoUltimoIdTransferencia',
            EquiposRecibidos: API + 'Equipos/GetRecepcionEquipos?criterio=',
            EquiposReparaciones: API + 'Equipos/GetReparaciones?',
            ReparacionesLista: API + 'Equipos/GetReparaciones_Lista',
            ReparacionDetalle: API + 'Equipos/GetReparacion_Detalle'
        },
        Modifica: {
            ModificarEstatusEquipo: API + 'Equipos/ModificarEstatusEquipo',
            EstadoActualiza: API + 'Equipos/EstadoActualiza'
        },
        Actualiza: {
            ReparacionCostoPrecio: API + 'Equipos/ActualizarCostoPrecioReparacion',
            ReparacionCancelar: API + 'Equipos/CancelarReparacion'
        },
        Accion: {
          EquipoRecibidosReporte:  API + 'EquipoReporte/GetEquiposRecibidoVistaReporte?criterio=',
          EquipoReparadoReporte:  API + 'EquipoReporte/ReporteReparaciones',
          PostEquipo_Delete:  API + 'Equipos/PostEquipo_Delete',
          EquipoRegistradosReporte: API + 'EquipoReporte/ReporteEquiposRegistrados',
          ValidarEliminacionEquipo: API + 'Equipos/ValidarEliminacionEquipo',
          GestionarEquipoEliminarRegistro: API + 'Equipos/GestionarEquipo_EliminarRegistro',
          GestionarEquipoConexionActual: API + 'Equipos/GestionarEquipo/ConexionActual',
          GestionarEquipoConsultaSql: API + 'Equipos/GestionarEquipo/ConsultaSql'
        }
    },
    Laptops: {
        Configuracion: API + 'api/Laptops/Configuracion',
        Equipo: API + 'api/Laptops/Equipo',
        Accesorios: API + 'api/Laptops/Accesorios',
        CambioPieza: API + 'api/Laptops/CambioPieza',
        CambioPiezaAnular: API + 'api/Laptops/CambioPieza/Anular',
        Historial: API + 'api/Laptops/Historial',
        ConfiguracionModulos: API + 'api/Laptops/Configuracion/Modulos',
        ConfiguracionModulosCorregir: API + 'api/Laptops/Configuracion/Modulos/Corregir',
        ConfiguracionModelosComponente: API + 'api/Laptops/Configuracion/ModelosComponente',
        ConfiguracionCorrecciones: API + 'api/Laptops/Configuracion/Correcciones',
        CustodiaConfiguracion: API + 'api/Laptops/Custodia/Configuracion',
        CustodiaPendientes: API + 'api/Laptops/Custodia/Pendientes',
        CustodiaRecibir: API + 'api/Laptops/Custodia/Recibir',
        CustodiaEntregarCliente: API + 'api/Laptops/Custodia/EntregarCliente',
    },
    Marca: {
        Inserta: {
            MarcaInserta: API + 'Marcas/Marca_Insert',
        },
    },
    Modelo: {
        Inserta: {
            ModeloInserta: API + 'Marcas/Modelo_Insert',
        },
    },
    Catalogos: {
        canalesLista: API + 'Catalogos/Canales_Combo',
        rncDgii: API + 'Catalogos/RncDgii',
        tipoTelefonoLista: API + 'Catalogos/Tipo_Telefono_Combo',
        marcasLista: API + 'Catalogos/Marcas_Combo',
        modeloLista: API + 'Catalogos/Modelos_Combo',
        almacenLista: API + 'Catalogos/Almacen_Combo',
        sucursales: API + 'Catalogos/GetSucursales',
        tipoFacturasLista: API + 'Catalogos/Tipos_Factura_Combo',
        tipoPagoLista: API + 'Catalogos/Tipos_Pagos_Combo',
        tipoComprobanteLista: API + 'Catalogos/GetComprobantes_Combo',
        accesorioLista: API + 'Catalogos/Accesorios_Facturacion_Lista',
        garantiaLista: API + 'Catalogos/Garantias_Combo',
        desbloqueadoLista: API + 'Catalogos/Desbloqueado_Combo',
        condicionEquipoLista: API + 'Catalogos/Condicion_Equipo_Combo',
        tecnologiasComboLista: API + 'Catalogos/Tecnologias_Combo',
        suplidorComboLista: API + 'Catalogos/Suplidor_Combo',
        AsumeITBIS: API + 'Catalogos/AsumeITBIS',
        statusTallerLista: API + 'Catalogos/GetStatusTaller',
        gruposLista: API + 'Catalogos/Grupos_Combo',
    },
    Clientes: {
        Consultas: {
            tipoClienteLista: API + 'Catalogos/Tipo_Cliente_Combo',
            ClienteLista: API + 'Clientes/Get_Cliente',
            ClientesConFacturasPendientes: API + 'Clientes/GetClientesConFacturasPendientes',
            FacturasPendientesPorCliente: API + 'Clientes/GetFacturasPendientesPorCliente',
            HistorialAbonos: API + 'Clientes/GetHistorialAbonos',
        },
        Inserta: {
          ClienteInserta: API + 'Clientes/Cliente_Insert',
          AbonoFactura: API + 'Clientes/AbonoAfactura',
          AbonoGeneral: API + 'Clientes/AbonoGeneral',
        },
        Edita: {
          ClienteUpdate: API + 'Clientes/Cliente_Update',
        },
        Accion: {
          ReciboAbono: API + 'ClientesReporte/ReciboAbono',
          ReciboAbonoGeneral: API + 'ClientesReporte/ReciboAbonoGeneral',
          HistorialAbonos: API + 'ClientesReporte/HistorialAbonos',
        }
    },
    Suplidor: {
        Consultas: {
            tipoSuplidorLista: API + 'Catalogos/Tipo_suplidor_Combo',
        },
        Inserta: {
            SuplidorInserta: API + 'Proveedores/Proveedor_Insert',
        }
    },
    Vendedor: {
        Consultas: {
            vendedoresLista: API + 'Catalogos/Vendedores_Combo'

        },
        Inserta: {
            vendedorInserta: API + 'Vendedores/Vendedor_Insert'
        }
    },
    Utilidades: {
      GetUtilidades: API + 'Utilidades/GetUtilidades',
            GetDetalleAbonos: API + 'Utilidades/GetDetalleAbonos',
  },
    Dashboard: {
        ResumenInteligente: API + 'Dashboard/ResumenInteligente',
        TopProductos: API + 'Dashboard/TopProductos',
        AlertasInteligentes: API + 'Dashboard/AlertasInteligentes',
        PrediccionVentas: API + 'Dashboard/PrediccionVentas',
        RentabilidadCategorias: API + 'Dashboard/RentabilidadCategorias',
        PatronActividad: API + 'Dashboard/PatronActividad',
        RecomendacionesPersonalizadas: API + 'Dashboard/RecomendacionesPersonalizadas',
        ComparacionPeriodos: API + 'Dashboard/ComparacionPeriodos',
        DeteccionAnomalias: API + 'Dashboard/DeteccionAnomalias',
        MarcarAlertaLeida: API + 'Dashboard/Alertas/MarcarLeida',
        ResumenEjecutivo: API + 'Dashboard/ResumenEjecutivo'
    },
    Login: {
        Login: API + 'login/login',
        ChangePassword: API + 'login/ChangePassword',
    },
    PreFacturas: {
        Crear: API + 'PreFacturas',
        AgregarDetalle: API + 'PreFacturas/detalle',
        Listar: API + 'PreFacturas',
        Detalle: API + 'PreFacturas', // Usar como `${APIURL.PreFacturas.Detalle}/${id}/detalle`
        Procesar: API + 'PreFacturas', // Usar como `${APIURL.PreFacturas.Procesar}/${id}/procesar`
        Anular: API + 'PreFacturas',   // Usar como `${APIURL.PreFacturas.Anular}/${id}/anular`
        Reporte: API + 'PreFacturas/reporte',
        ReporteMini: API + 'PreFacturas/reporte-mini',
    },
    Inventario: {
        IniciarSesion: API + 'api/Inventario/IniciarSesion',
        RegistrarEscaneo: API + 'api/Inventario/RegistrarEscaneo',
        Pendientes: API + 'api/Inventario/Pendientes',
        Escaneados: API + 'api/Inventario/Escaneados',
        Finalizar: API + 'api/Inventario/Finalizar',
        Sesion: API + 'api/Inventario/Sesion',
        Pausar: API + 'api/Inventario/Pausar',
        Reanudar: API + 'api/Inventario/Reanudar',
        Activos: API + 'api/Inventario/Activos',
        Cancelar: API + 'api/Inventario/Cancelar',
        Faltantes: API + 'api/Inventario/Faltantes',
        Sobrantes: API + 'api/Inventario/Sobrantes',
    },
    //}
}
