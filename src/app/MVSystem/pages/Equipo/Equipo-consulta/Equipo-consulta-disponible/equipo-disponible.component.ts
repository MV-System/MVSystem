import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IMyDrpOptions } from 'mydaterangepicker';
import { forkJoin, Subscription } from 'rxjs';
import { escaparHtml } from 'src/app/core/utils/html';

declare var JsBarcode: any;

import {
  Almacen,
  MarcaEquipo,
  ModeloEquipo,
  Suplidor,
  Grupo,
} from 'src/app/core/interfaces/catalogo.interface';
import { EquipoDisponible } from 'src/app/core/interfaces/equipo.interface';
import { VendedorLista } from 'src/app/core/interfaces/vendedor.interface';
import { CatalogosService } from 'src/app/core/services/catalogos.service';
import { EquipoService } from 'src/app/core/services/equipo.service';
import { ToastrService } from 'ngx-toastr';
import { CreatorPDFFile } from 'src/app/helpers/helper';
import { LoginService } from 'src/app/auth/login.service';
import { LoadingService } from 'src/app/shared/components/r-loading/loading.service';
import { ValidatorPermissionService } from 'src/app/core/services/validator-permission.service';
import { UserTrackingService } from 'src/app/core/services/user-tracking.service';

@Component({
  selector: 'app-equipo-disponible',
  templateUrl: './equipo-disponible.component.html',
  styleUrls: ['./equipo-disponible.component.css'],
})
export class EquipoDisponibleComponent implements OnInit, OnDestroy, OnChanges {
  constructor(
    private loading: LoadingService,
    private fb: FormBuilder,
    private equipoService: EquipoService,
    private catalogosService: CatalogosService,
    private toast: ToastrService,
    private loginService: LoginService,
    private validatorPermissionService:ValidatorPermissionService,
    private tracking: UserTrackingService
  ) { }



  /** Serial de la laptop cuyo historial de cambios de pieza se está mostrando. */
  historialImei: string | null = null;

  SelectSucursal(): boolean {
    return this.validatorPermissionService.validateUserRole("CB_SUCURSAL");
  }

  puedeVerCosto(): boolean {
    return this.validatorPermissionService.validateUserRole("EQP_VER_COSTO");
  }

  puedeVerHistorialLaptop(): boolean {
    return this.validatorPermissionService.validateUserRole("LAPTOP_CAMBIO_PIEZA")
      || this.validatorPermissionService.validateUserRole("LAPTOP_CUSTODIA_CONSULTA");
  }

  // Este método se llama cuando cambia el número de elementos por página
  onPageSizeChange() {
   //  debugger;
    // Si se selecciona "Todos", mostramos todos los registros
    if (this.filter.pageSize === this.totalRecord) {
      this.filter.pageIndex = 1;  // Restablecer a la primera página
    } else {
      this.filter.pageIndex = 1;  // Siempre resetear a página 1 cuando cambia el tamaño
    }
    this.currentPage = 1;
    this.obtenerEquiposDisponibles(false);  // Rehacer la consulta para actualizar los datos (sin resetear página porque ya lo hicimos)
  }

  ngOnInit(): void {
    //this.loading.showLoading();
    this.obtenerEquiposDisponibles();
    this.loadCatalogos();
//this.loading.hideLoading();

    // 📊 Tracking: Registro de acceso al módulo
    this.tracking.trackPageView('MNU_CONS_EQUIPOS', 'PageView').subscribe();
  }
  ngOnChanges(changes: SimpleChanges): void {
    const change = changes["clearFilter"];
    if (change && change.previousValue != change.currentValue) {
      this.clearFilters();
    }

  }
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.conteoModelosSubscription?.unsubscribe();
  }
  @Input() clearFilter: any;
  subscription!: Subscription;
  printing: boolean = false;
  rangeDatePlaceholder: Date = new Date();
  equipoQuantity:  number = 0;
  totalInventario: number = 0;
  currentPage:     number = 1;
  totalRecord!:    number;
  line!:           number;
  lastLine!:       number;
  almacenListado: Almacen[] = [];
  modeloListado:  ModeloEquipo[] = [];
  /** Opciones del combo "Modelo o marca": una por marca ("MARCA – todos los modelos") y una por modelo. */
  opcionesModeloMarca: OpcionModeloMarca[] = [];
  listaVendedor:  VendedorLista[] = [];
  listaSuplidor:  Suplidor[] = [];
  listaGrupos:    Grupo[] = [];
  equiposDisponibles: EquipoDisponible[] = [];
  equiposPorModelo: { idModelo: number; modelo: string; cantidad: number }[] = [];
  isLoading: boolean = false; // Variable para controlar el estado de carga
  private conteoModelosSubscription?: Subscription;


  filter: any = {
    almacen: 0,
    modelo: 0,
    marca: null,
    grupo: null,
    imei: '',
    suplidor: '',
    pageIndex: 1,
    pageSize: 10,
    fechaInicio: '',
    fechaFinal: '',
    Empresa:this.loginService.getUserEmpresa,
    IdEmpresa:this.loginService.getUserIdEmpresa,
    IdSucursal:this.loginService.getUserIdSucursal,
  };
  myDateRangePickerOptions: IMyDrpOptions = {
    dateFormat: 'dd.mm.yyyy',
  };
  form: FormGroup = this.fb.group({
    almacen: [''],
    suplidor: [''],
    imei: [''],
    modelo: [null],
    grupo: [null],
    rangeDate: [''],
    totalEquipos: [0,],
    totalInventario: [0,]
  });
  clearFilters() {
   // this.loading.showLoading();
    this.form.reset();
    // Como al cargar la página: el combo de sucursal vuelve a la sucursal del usuario
    const sucursalUsuario = this.loginService.getUserIdSucursal;
    if (sucursalUsuario) {
      this.form.get('almacen')?.setValue(sucursalUsuario, { emitEvent: false });
    }
    this.filter.imei = '';
    this.filter.fechaInicio = '';
    this.filter.fechaFinal = '';
    this.obtenerEquiposDisponibles()
    //this.loading.hideLoading();
  }
  obtenerTotalEquipos(cantidadEquipo: number) {
    this.equipoQuantity = cantidadEquipo;
  }
  obtenerTotalInventario(totalInventario: number) {
    this.totalInventario = totalInventario;
  }
  onFilterPropHasValue(){

    if(
    this.filter.imei !=="" ||
    this.filter.fechaInicio !="" ||
    this.filter.fechaFinal !==""||
    this.filter.almacen  !==""||
    this.filter.modelo !== 0 ||
    this.filter.marca ||
    this.filter.suplidor !==""){

      this.filter.pageIndex = 1;
    }

  }

onEnterKey(event: Event) {
  const keyboardEvent = event as KeyboardEvent;
  keyboardEvent.preventDefault();
  this.obtenerEquiposDisponibles();
}

obtenerEquiposDisponibles(resetPage: boolean = true) {
  this.loading.showLoading();
  this.isLoading = true;

  this.getValueFilterForm();

  // Solo resetear a página 1 si se especifica (al cambiar filtros)
  if (resetPage) {
    this.onFilterPropHasValue();
  }

  if (this.subscription) {
    this.subscription.unsubscribe();
  }
  if (resetPage) {
    this.conteoModelosSubscription?.unsubscribe();
    this.equiposPorModelo = [];
  }



  // Al cambiar filtros (resetPage) los conteos por modelo necesitan toda la consulta: se pide todo en UNA sola
  // llamada y la página se recorta aquí (mismo orden del SP). Antes eran dos llamadas: la página y luego todo.
  // Al cambiar de página o de tamaño (resetPage = false) se sigue pidiendo solo la página al servidor.
  const consulta = resetPage
    ? { ...this.filter, pageIndex: 1, pageSize: this.PAGE_SIZE_TODOS }
    : this.filter;

  this.subscription = this.equipoService
    .getEquipoDisponible(consulta)
    .subscribe({
      next: (respuesta) => {
        let equipo = respuesta;
        if (resetPage) {
          this.equiposPorModelo = this.contarPorModelo(respuesta);
          equipo = this.recortarPagina(respuesta);
        }

        const [primerRegistro] = equipo;
        const record = primerRegistro?.totalRecord || 0;
        const totalInventario = primerRegistro?.totalInventario || 0;

        this.obtenerTotalEquipos(record);
        this.obtenerTotalInventario(totalInventario);
        this.loading.hideLoading();
        this.isLoading = false;

        if (primerRegistro) {
          this.totalRecord = primerRegistro.totalRecord;
          this.line = primerRegistro.line;
          this.lastLine = primerRegistro.lastLine;
        }

        this.equiposDisponibles = equipo;
      },
      error: () => {
        this.loading.hideLoading();
        this.isLoading = false;
        if (resetPage) {
          this.equiposPorModelo = [];
        }
        this.toast.error('No se pudieron cargar los equipos disponibles. Intente de nuevo.', 'Error');
      }
    });
}

/** Tamaño de página para traer toda la consulta (igual que el widget del Dashboard). */
private readonly PAGE_SIZE_TODOS = 999999;

/** Conteo de equipos por modelo sobre toda la consulta, ordenado por nombre. */
private contarPorModelo(todosLosEquipos: EquipoDisponible[]): { idModelo: number; modelo: string; cantidad: number }[] {
  const conteos = new Map<number, { idModelo: number; modelo: string; cantidad: number }>();
  todosLosEquipos.forEach((item) => {
    if (!item) return; // fila vacía: no cuenta (antes tampoco se contaba)
    const modelo = conteos.get(item.idModelo);
    if (modelo) {
      modelo.cantidad++;
    } else {
      conteos.set(item.idModelo, {
        idModelo: item.idModelo,
        modelo: item.descripcion || 'Modelo sin descripción',
        cantidad: 1
      });
    }
  });
  return Array.from(conteos.values())
    .sort((a, b) => a.modelo.localeCompare(b.modelo, 'es'));
}

/**
 * Página actual tomada de la consulta completa. Las líneas se calculan como el SP:
 * Linea = inicio + 1; Ultima_Linea = mínimo entre fin de página y total.
 */
private recortarPagina(todosLosEquipos: EquipoDisponible[]): EquipoDisponible[] {
  const total = todosLosEquipos.length;
  const tamano = Number(this.filter.pageSize) || 10;
  const pagina = Number(this.filter.pageIndex) || 1;
  const inicio = (pagina - 1) * tamano;
  const fin = Math.min(inicio + tamano, total);
  return todosLosEquipos.slice(inicio, fin).map((e) => (e ? { ...e, line: inicio + 1, lastLine: fin } : e));
}
  printReportEquipoDisponibles() {
    this.loading.showLoading();
    this.printing = true;

    this.equipoService.postEquipoDisponible(this.filter)
      .subscribe((blobResp) => {
        CreatorPDFFile(blobResp);
        this.loading.hideLoading();
        this.printing = false;
      }, (err) => {
        this.toast.error('Error al imprimir reporte', 'Error');
        this.loading.hideLoading();
        this.printing = false;
    });
  }

  /**
   * Comparte el reporte de equipos disponibles usando la API nativa de compartir del navegador
   * Para dispositivos móviles: permite compartir por WhatsApp, Email, etc.
   */
  compartirReporteEquipos() {
    // Verificar si el navegador soporta la Web Share API
    if (!navigator.share) {
      this.toast.warning('Tu navegador no soporta la función de compartir. Por favor, usa un navegador moderno en tu dispositivo móvil.');
      return;
    }

    // Mostrar loading
    this.loading.showLoading();
    this.printing = true;

    // Generar el PDF usando el mismo endpoint que la impresión normal
    this.equipoService.postEquipoDisponible(this.filter)
      .subscribe({
        next: async (blob) => {
          try {
            // Convertir el Blob a File (necesario para navigator.share)
            const fileName = `Reporte_Equipos_Disponibles_${new Date().toISOString().split('T')[0]}.pdf`;
            const file = new File([blob], fileName, { type: 'application/pdf' });

            // Intentar compartir el archivo
            try {
              await navigator.share({
                title: 'Reporte de Equipos Disponibles',
                text: 'Reporte de Equipos Disponibles - MVSystem',
                files: [file]
              } as any); // usar 'as any' para evitar error de tipos en TS

              this.toast.success('Reporte compartido exitosamente');
            } catch (shareError: any) {
              // Si falla el share con archivos, intentar solo descargar
              if (shareError.name === 'NotAllowedError' || shareError.message?.includes('files')) {
                this.toast.warning('No se puede compartir el archivo. Se descargará en su lugar.');
                CreatorPDFFile(blob);
              } else if (shareError.name !== 'AbortError') {
                // Cualquier otro error que no sea cancelación del usuario
                console.error('Error al compartir:', shareError);
                this.toast.warning('Error al compartir. Descargando archivo…');
                CreatorPDFFile(blob);
              }
              // Si es AbortError (usuario canceló), no hacer nada
            }
          } catch (error) {
            console.error('Error al procesar el archivo:', error);
            this.toast.error('Error al procesar el archivo para compartir');
            CreatorPDFFile(blob); // Fallback a descarga normal
          } finally {
            this.loading.hideLoading();
            this.printing = false;
          }
        },
        error: (err) => {
          console.error('Error al generar reporte:', err);
          this.toast.error('Error al generar reporte', 'Error');
          this.loading.hideLoading();
          this.printing = false;
        }
      });
  }

  /**
   * Copia el IMEI al portapapeles
   * @param imei - IMEI a copiar
   */
  /**
   * Genera una etiqueta/label imprimible para un equipo con código de barras
   * Optimizado para impresoras térmicas de etiquetas 50mm x 30mm
   * @param equipo - Datos del equipo para generar el label
   */
  generarLabelEquipo(equipo: EquipoDisponible) {
    const empresaNombre = this.loginService.getUserEmpresa || 'MV System';
    const fechaRegistro = new Date(equipo.fecharegistro).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });

    // Generar el SVG del código de barras usando jsbarcode
    let barcodeSVG = '';
    try {
      const canvas = document.createElement('canvas');
      JsBarcode(canvas, equipo.imei, {
        format: 'CODE128',
        width: 1.8,
        height: 50,
        displayValue: false,
        margin: 3
      });
      barcodeSVG = canvas.toDataURL('image/png');
    } catch (error) {
      console.error('Error generando código de barras:', error);
      barcodeSVG = ''; // Si falla, continuar sin código de barras
    }

    // Determinar qué precio mostrar (Detalle si existe, sino Mayor) - OCULTO
    // const precioMostrar = equipo.precioDetalle > 0 ? equipo.precioDetalle : equipo.precioPorMayor;

    const labelHTML = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Etiqueta - ${escaparHtml(equipo.imei)}</title>
        <style>
          @page {
            size: 50mm 30mm;
            margin: 0;
            padding: 0;
          }

          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          html, body {
            width: 50mm;
            height: 30mm;
            margin: 0;
            padding: 0;
          }

          body {
            font-family: Arial, sans-serif;
            background: white;
            overflow: hidden;
          }

          .label-container {
            width: 50mm;
            height: 30mm;
            background: white;
            border: 0.5px solid #000;
            padding: 1.2mm;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            font-size: 7pt;
            line-height: 1;
          }

          .label-header {
            text-align: center;
            padding-bottom: 0.3mm;
            margin-bottom: 0.2mm;
            font-size: 6pt;
            font-weight: bold;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .barcode-section {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 0.2mm 0;
            overflow: hidden;
          }

          .barcode-section img {
            max-width: 100%;
            max-height: 8.5mm;
            width: auto;
            height: auto;
          }

          .barcode-value {
            font-size: 5.5pt;
            font-weight: bold;
            font-family: 'Courier New', monospace;
            text-align: center;
            margin-top: 0.2mm;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: clip;
          }

          .modelo-section {
            text-align: center;
            padding: 0.1mm 0;
            margin: 0.1mm 0;
            font-size: 5.2pt;
            font-weight: bold;
            color: #000;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            height: 2.5mm;
            display: flex;
            align-items: center;
            justify-content: center;
            border-bottom: 0.5px solid #000;
          }

          .label-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 5.8pt;
            gap: 0.2mm;
            height: 4.5mm;
            padding: 0.2mm 0.5mm 0 0.5mm;
          }

          .footer-item {
            flex: 1;
            text-align: center;
            line-height: 0.85;
            overflow: hidden;
            padding: 0 0.3mm;
          }

          .footer-label {
            font-size: 4.8pt;
            color: #333;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: -0.4px;
            line-height: 1;
            margin-bottom: 0.2mm;
          }

          .footer-value {
            font-size: 6pt;
            font-weight: bold;
            color: #000;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            line-height: 1;
          }

          .print-instructions {
            position: fixed;
            top: 10px;
            right: 10px;
            font-size: 11px;
            color: #333;
            background-color: #fff3cd;
            padding: 8px 12px;
            border: 1px solid #ffc107;
            border-radius: 3px;
            z-index: 1000;
          }

          @media print {
            @page {
              size: 50mm 30mm;
              margin: 0;
              padding: 0;
            }

            body {
              margin: 0;
              padding: 0;
              width: 50mm;
              height: 30mm;
              background: white;
            }

            .print-instructions {
              display: none;
            }

            .label-container {
              box-shadow: none;
              margin: 0;
              width: 50mm;
              height: 30mm;
            }
          }
        </style>
      </head>
      <body>
        <div class="print-instructions">
          <strong>Impresión:</strong> Ctrl+P | Márgenes: 0mm
        </div>

        <div class="label-container">
          <div class="label-header">${escaparHtml(empresaNombre)}</div>

          <div class="barcode-section">
            ${barcodeSVG ? `<img src="${barcodeSVG}" alt="Código de barras">` : ''}
            <div class="barcode-value">${escaparHtml(equipo.imei)}</div>
          </div>

          <div class="modelo-section">${escaparHtml(equipo.descripcion)}</div>

          <div class="label-footer">
            <div class="footer-item">
              <div class="footer-label">Fecha</div>
              <div class="footer-value">${fechaRegistro}</div>
            </div>
            <!-- Precio oculto: RD$ 0.00
            <div class="footer-item">
              <div class="footer-label">Precio</div>
              <div class="footer-value">RD$ 0.00</div>
            </div>
            -->
          </div>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank', 'width=400,height=300');
    if (printWindow) {
      printWindow.document.write(labelHTML);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    } else {
      this.toast.error('No se pudo abrir la ventana de impresión. Verifica los permisos del navegador.');
    }
  }

  /**
   * Copia el IMEI al portapapeles
   * @param imei - IMEI a copiar
   */
  copiarIMEI(imei: string, event?: Event) {
    if (!imei) {
      this.toast.warning('No hay IMEI para copiar');
      return;
    }

    // Obtener el botón que disparó el evento para agregar efecto visual
    const button = event?.target as HTMLElement;
    const copyButton = button?.closest('.btn-copy-inline') as HTMLElement;

    if (navigator.clipboard && window.isSecureContext) {
      // Usar la API moderna del portapapeles
      navigator.clipboard.writeText(imei).then(() => {
        this.toast.success(`IMEI copiado: ${imei}`);
        this.activarEfectoCopia(copyButton);
      }).catch(err => {
        console.error('Error al copiar:', err);
        this.fallbackCopyText(imei, copyButton);
      });
    } else {
      // Fallback para navegadores más antiguos
      this.fallbackCopyText(imei, copyButton);
    }
  }

  /**
   * Activa el efecto visual de copiado
   * @param button - Elemento del botón
   */
  private activarEfectoCopia(button: HTMLElement | null) {
    if (button) {
      button.classList.add('copied');
      setTimeout(() => {
        button.classList.remove('copied');
      }, 600); // Duración de la animación
    }
  }

  /**
   * Método de respaldo para copiar texto
   * @param text - Texto a copiar
   * @param button - Botón para aplicar efecto
   */
  private fallbackCopyText(text: string, button?: HTMLElement) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand('copy');
      this.toast.success(`IMEI copiado: ${text}`);
      this.activarEfectoCopia(button || null);
    } catch (err) {
      console.error('Error al copiar:', err);
      this.toast.error('No se pudo copiar el IMEI');
    } finally {
      document.body.removeChild(textArea);
    }
  }

  getValueFilterForm() {

    let almacenValue;
    if(this.form.get('almacen')?.value !="")
  {
     almacenValue =this.form.get('almacen')?.value;
  }
  else
  {
     almacenValue =this.loginService.getUserIdSucursal; //this.form.get('almacen')?.value;
  }
  //let  almacenValue =this.form.get('almacen')?.value;
    let suplidorValue =this.form.get('suplidor')?.value;
    let modeloValue = this.form.get('modelo')?.value;
    let imei = this.form.get('imei')?.value;

    this.filter.almacen = almacenValue == null ? 0 : almacenValue;
    this.filter.suplidor = suplidorValue == null ? '' : suplidorValue;
    // El combo "Modelo o marca" guarda una clave: 'ma-<idMarca>' (todos los modelos de la marca) o 'mo-<idModelo>'
    this.filter.modelo = 0;
    this.filter.marca = null;
    const claveModeloMarca = typeof modeloValue === 'string' ? modeloValue : '';
    if (claveModeloMarca.startsWith('ma-')) {
      this.filter.marca = Number(claveModeloMarca.substring(3)) || null;
    } else if (claveModeloMarca.startsWith('mo-')) {
      this.filter.modelo = Number(claveModeloMarca.substring(3)) || 0;
    }
    this.filter.imei = imei == null ? '' : imei;
    this.filter.grupo = this.form.get('grupo')?.value ?? null;
  }
  setDateRange(): void {
    let date = new Date();
    this.form.patchValue({
      rangoFecha: {
        beginDate: {
          day: date.getDate(),
          month: date.getMonth() + 1,
          year: date.getFullYear(),
        },
        endDate: {
          day: date.getDate(),
          month: date.getMonth() + 1,
          year: date.getFullYear(),
        },
      },
    });
  }
  onDateRangeChanged(event: any) {
    if (event.beginDate.year === 0) {
      this.filter.fechaInicio = '';
      this.filter.fechaFinal = '';
    } else {
      this.filter.fechaInicio = `${event.beginDate.month}/${event.beginDate.day}/${event.beginDate.year}`;
      this.filter.fechaFinal = `${event.endDate.month}/${event.endDate.day}/${event.endDate.year}`;
    }

    this.obtenerEquiposDisponibles();
  }
  pageChanged(index: number) {
    this.currentPage = index;
    this.filter.pageIndex = index;
    this.obtenerEquiposDisponibles(false); // false = no resetear página
  }

  loadCatalogos(){
    this.loading.showLoading();
    forkJoin([
      this.catalogosService.getSucursales(),
      this.catalogosService.getModeloLista(),
      this.catalogosService.getSuplidorLista(),
      this.catalogosService.getGruposLista(),
      this.catalogosService.getMarcasLista(),
    ]).subscribe(resp =>{
      this.almacenListado = resp[0];
      // El combo de sucursal muestra la sucursal del usuario (la consulta inicial ya la usa)
      const almacenActual = this.form.get('almacen')?.value;
      const sucursalUsuario = this.loginService.getUserIdSucursal;
      if ((almacenActual === '' || almacenActual == null) && sucursalUsuario
        && this.almacenListado.some(a => String(a.iD_Almacen) === String(sucursalUsuario))) {
        this.form.get('almacen')?.setValue(sucursalUsuario, { emitEvent: false });
      }
      this.modeloListado = resp[1];
      this.listaSuplidor = resp[2];
      this.listaGrupos = resp[3];
      this.opcionesModeloMarca = this.armarOpcionesModeloMarca(resp[4], resp[1]);
    })
    this.loading.hideLoading();
  }

  private static normalizarTexto(texto: string): string {
    return (texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  /** Una opción por marca (primero) y una por cada uno de sus modelos, ordenadas por marca. */
  private armarOpcionesModeloMarca(marcas: MarcaEquipo[], modelos: ModeloEquipo[]): OpcionModeloMarca[] {
    const norm = EquipoDisponibleComponent.normalizarTexto;
    const nombreMarca = new Map<number, string>();
    (marcas || []).forEach(m => { if (m.iD_Marca != null) nombreMarca.set(m.iD_Marca, (m.descripcion || '').trim()); });

    const modelosPorMarca = new Map<number, ModeloEquipo[]>();
    (modelos || []).forEach(m => {
      const idMarca = m.iD_Marca ?? 0;
      if (!modelosPorMarca.has(idMarca)) modelosPorMarca.set(idMarca, []);
      modelosPorMarca.get(idMarca)!.push(m);
    });

    const idsMarca = Array.from(modelosPorMarca.keys())
      .sort((a, b) => (nombreMarca.get(a) || '').localeCompare(nombreMarca.get(b) || '', 'es'));

    const opciones: OpcionModeloMarca[] = [];
    idsMarca.forEach(idMarca => {
      const marca = nombreMarca.get(idMarca) || '';
      if (idMarca && marca) {
        opciones.push({
          key: `ma-${idMarca}`, tipo: 'marca', label: `${marca} – todos los modelos`, marca,
          busca: norm(marca)
        });
      }
      modelosPorMarca.get(idMarca)!
        .sort((a, b) => (a.descripcion || '').localeCompare(b.descripcion || '', 'es'))
        .forEach(m => opciones.push({
          key: `mo-${m.iD_Modelo}`, tipo: 'modelo', label: m.descripcion, marca,
          busca: norm(`${m.descripcion} ${marca}`)
        }));
    });
    return opciones;
  }

  /**
   * Coincide por el texto del modelo o por el nombre de su marca, sin distinguir mayúsculas ni acentos.
   * Cada palabra escrita debe aparecer (en cualquier orden): "dell latitude" encuentra "Latitude 3410" de la marca Dell.
   */
  buscarModeloMarca = (termino: string, item: OpcionModeloMarca): boolean =>
    EquipoDisponibleComponent.normalizarTexto(termino)
      .split(/\s+/)
      .filter(palabra => palabra.length > 0)
      .every(palabra => item.busca.includes(palabra));
}

export interface OpcionModeloMarca {
  key: string;
  tipo: 'marca' | 'modelo';
  label: string;
  marca: string;
  busca: string;
}
