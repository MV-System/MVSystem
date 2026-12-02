import { Component, OnDestroy, OnInit } from '@angular/core';
import { concat, defer, EMPTY, Observable, Subscription } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IMyDrpOptions } from 'mydaterangepicker';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from 'src/app/auth/login.service';
import { Utilidades, utilidadesFiltros } from 'src/app/core/interfaces/utilidades.interface';
import { UtilidadesService } from 'src/app/core/services/utilidades.service';
import { ValidatorPermissionService } from 'src/app/core/services/validator-permission.service';
import { LoadingService } from 'src/app/shared/components/r-loading/loading.service';
import { UserTrackingService } from 'src/app/core/services/user-tracking.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {

// Rendimiento (Fase 3): estado de carga por tarjeta y escalonamiento de consultas
cargandoDia = true;
cargandoSemana = true;
cargandoMes = true;
errorDia = false;
errorSemana = false;
errorMes = false;
private readonly WIDGETS_ARRIBA = 2;               // Top modelos y Top equipos lentos
private readonly ESPERA_MAXIMA_WIDGETS_MS = 20000; // respaldo si un widget no avisa
private widgetsCargados = 0;
private utilidadesIniciadas = false;
private temporizadorUtilidades?: ReturnType<typeof setTimeout>;
private utilidadesSubscription?: Subscription;
private filtrosUtilidades: utilidadesFiltros[] = [];

// Options
view: [number, number] = [600, 180];
gradient: boolean = true;
showLegend: boolean = true;
showLabels: boolean = true;
isDoughnut: boolean = false;
data: Utilidades = {
  costo_Equipos: 0,
  venta_Equipos: 0,
  itbis_Equipos: 0,
  ganancia_Equipos: 0,
  costo_Accesorios: 0,
  venta_Accesorios: 0,
  itbis_Accesorios: 0,
  ganancia_Accesorios: 0,
  costo_Reparaciones: 0,
  venta_Reparaciones: 0,
  itbis_Reparaciones: 0,
  ganancia_Reparaciones: 0,
  costo_Desbloqueos: 0,
  venta_Desbloqueos: 0,
  itbis_Desbloqueos: 0,
  ganancia_Desbloqueos: 0,
  abonos_Credito: 0,
  valida: 0
}; // Inicializa data

rangeDatePlaceholder: Date = new Date();

colorScheme = { domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA']};
Ordinal= { domain: ['#E44D25', '#5AA454', '#A10A28', '#C7B42C', '#AAAAAA'] };
CoolBlues= { domain: ['#0072B1', '#0062A1', '#005394', '#004078'] };
Vibrant= { domain: ['#FF5733', '#33FF57', '#5733FF', '#FFC300'] };
Flat= { domain: ['#F39C12', '#E67E22', '#D35400', '#C0392B', '#8E44AD'] };
Neon= { domain: ['#00FF00', '#FF00FF', '#00FFFF', '#FFFF00'] }

myDateRangePickerOptions: IMyDrpOptions = {
  dateFormat: 'dd.mm.yyyy',
};
singleVentasDia = [
  { "name": "Equipos", "value": this.data.venta_Equipos },
  { "name": "Acc.", "value": this.data.venta_Accesorios },
  { "name": "Desblq.", "value": this.data.venta_Desbloqueos },
  { "name": "Reps.", "value": this.data.venta_Reparaciones }
];
singleVentasSemana = [
  { "name": "Equipos", "value": this.data.venta_Equipos },
  { "name": "Acc.", "value": this.data.venta_Accesorios },
  { "name": "Desblq.", "value": this.data.venta_Desbloqueos },
  { "name": "Reps.", "value": this.data.venta_Reparaciones }
];
singleVentasMes = [
  { "name": "Equipos", "value": this.data.venta_Equipos },
  { "name": "Acc.", "value": this.data.venta_Accesorios },
  { "name": "Desblq.", "value": this.data.venta_Desbloqueos },
  { "name": "Reps.", "value": this.data.venta_Reparaciones }
];

// Declaración de fechas
fechaHoy: Date = new Date();
FechaInicioSemana: Date = new Date();
FechaInicioMes: Date = new Date();

//UtilidadesForm: FormGroup = this.fb.group({});

constructor(
  private validatorPermissionService:ValidatorPermissionService,
  private loading: LoadingService,
  private UtilidadesServices: UtilidadesService,
  private fb: FormBuilder,
  private toastr: ToastrService,
  private tracking: UserTrackingService
) {}
// Calcular las fechas de inicio de la semana y del mes actual
private calcularFechas() {
const diaActual = this.fechaHoy.getDay();
const diasDesdeLunes = diaActual === 0 ? 6 : diaActual - 1;

// Calcular el lunes de la semana actual
this.FechaInicioSemana = new Date(this.fechaHoy);
this.FechaInicioSemana.setDate(this.fechaHoy.getDate() - diasDesdeLunes);

// Primer día del mes actual
this.FechaInicioMes = new Date(this.fechaHoy.getFullYear(), this.fechaHoy.getMonth(), 1);
}

VerFormConsultaUtilidades(): boolean {
  return this.validatorPermissionService.validateUserRole("verUtilidadesToolStripMenuItem");
}
// setResponsiveView() {
//   const width = Math.min(window.innerWidth - 80, 900); // 80px de margen, máximo 900px
//   this.view = [width, 180];
// }
setResponsiveView() {
  if (window.innerWidth < 600) {
    this.view = [300, 200]; // Más pequeño para móvil
  } else {
    this.view = [600, 180]; // Tamaño normal para escritorio
  }
}
ngOnInit(): void {
   this.setResponsiveView();

  // 📊 TRACKING: Registrar vista del Dashboard
  this.tracking.trackPageView('DashBoard IA', 'PageView').subscribe();

  // Calcular el inicio de la semana y el mes actual
  this.calcularFechas();

  // Inicializar el filtro con las fechas calculadas
  const fechaHoy = new Date();
fechaHoy.setHours(fechaHoy.getHours() - 4); // Restar 4 horas

// Calcular el inicio de la semana (lunes)
const diaActual = fechaHoy.getDay(); // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
const diferencia = diaActual === 0 ? -6 : 1 - diaActual; // Si hoy es domingo, retrocede 6 días
const fechaInicioSemana = new Date(fechaHoy);
fechaInicioSemana.setDate(fechaHoy.getDate() + diferencia);
fechaInicioSemana.setHours(fechaInicioSemana.getHours() - 4); // Restar 4 horas


const filterDia: utilidadesFiltros = {
    FI: fechaHoy.toISOString().split('T')[0],
    FF: fechaHoy.toISOString().split('T')[0],
    sucursal:4// this.loginService.getUserIdSucursal, // Asegúrate de que esto retorne el valor correcto
};

const filterSemana: utilidadesFiltros = {
    FI: fechaInicioSemana.toISOString().split('T')[0],
    FF: fechaHoy.toISOString().split('T')[0],
    sucursal: 4//this.loginService.getUserIdSucursal, // Asegúrate de que esto retorne el valor correcto
};
  const filterMes: utilidadesFiltros = {
    FI: this.FechaInicioMes.toISOString().split('T')[0],
    FF: this.fechaHoy.toISOString().split('T')[0],
    sucursal: 4//this.loginService.getUserIdSucursal, // Asegúrate de que esto retorne el valor correcto

  };
  // Rendimiento (Fase 3): las consultas van escalonadas. Primero cargan los dos widgets de arriba (lo visible);
  // cuando ambos terminan, Utilidades del dia, la semana y el mes, una tras otra. Cada tarjeta muestra "Cargando…".
  // Solo quien tiene el permiso de Utilidades ve este panel; sin él, el API responde 403 y no se consulta.
  this.filtrosUtilidades = [filterDia, filterSemana, filterMes];
  if (this.VerFormConsultaUtilidades()) {
    // Respaldo: si un widget no avisa a tiempo, las utilidades cargan igual.
    this.temporizadorUtilidades = setTimeout(() => this.cargarUtilidadesEnOrden(), this.ESPERA_MAXIMA_WIDGETS_MS);
  }
}

ngOnDestroy(): void {
  clearTimeout(this.temporizadorUtilidades);
  this.utilidadesSubscription?.unsubscribe();
}

/** Lo llama cada widget de arriba al terminar (bien o con error). Con los dos listos, siguen las utilidades. */
onWidgetCargado(): void {
  this.widgetsCargados++;
  if (this.widgetsCargados >= this.WIDGETS_ARRIBA) {
    this.cargarUtilidadesEnOrden();
  }
}

/** Dia → semana → mes, de a una consulta a la vez; un error en una no detiene las siguientes. Solo corre una vez. */
private cargarUtilidadesEnOrden(): void {
  if (this.utilidadesIniciadas || !this.VerFormConsultaUtilidades()) {
    return;
  }
  this.utilidadesIniciadas = true;
  clearTimeout(this.temporizadorUtilidades);

  const [filterDia, filterSemana, filterMes] = this.filtrosUtilidades;
  this.utilidadesSubscription = concat(
    this.GetUtilidadesDia(filterDia),
    this.GetUtilidadesSemana(filterSemana),
    this.GetUtilidadesMes(filterMes)
  ).subscribe();
}

GetUtilidadesDia(filterDia: utilidadesFiltros): Observable<unknown> {
  this.cargandoDia = true;
  this.errorDia = false;
  return this.consultarUtilidades(filterDia,
    (serie) => this.singleVentasDia = serie,
    (error) => { this.errorDia = error; this.cargandoDia = false; });
}

GetUtilidadesSemana(filterSemana: utilidadesFiltros): Observable<unknown> {
  this.cargandoSemana = true;
  this.errorSemana = false;
  return this.consultarUtilidades(filterSemana,
    (serie) => this.singleVentasSemana = serie,
    (error) => { this.errorSemana = error; this.cargandoSemana = false; });
}

GetUtilidadesMes(filterMes: utilidadesFiltros): Observable<unknown> {
  this.cargandoMes = true;
  this.errorMes = false;
  return this.consultarUtilidades(filterMes,
    (serie) => this.singleVentasMes = serie,
    (error) => { this.errorMes = error; this.cargandoMes = false; });
}

/**
 * Una consulta de Utilidades para una tarjeta. Mismo procesamiento y mismos avisos que antes;
 * el error no corta la cadena (las demás tarjetas cargan igual).
 */
private consultarUtilidades(
  filtro: utilidadesFiltros,
  asignarSerie: (serie: { name: string; value: number }[]) => void,
  terminar: (huboError: boolean) => void
): Observable<unknown> {
  return defer(() => this.UtilidadesServices.GetUtilidades(filtro)).pipe(
    tap((equipos: Utilidades) => {
      if (equipos) {
        this.data = equipos;
        asignarSerie([
          { "name": "Equipos", "value": Math.round(this.data.venta_Equipos) },
          { "name": "Acc.", "value": Math.round(this.data.venta_Accesorios) },
          { "name": "Desblq.", "value": Math.round(this.data.venta_Desbloqueos) },
          { "name": "Reps.", "value": Math.round(this.data.venta_Reparaciones) }
        ]);
      } else {
        this.toastr.warning('No se encontraron utilidades.');
      }
      terminar(false);
    }),
    catchError((error) => {
      console.error('Error al obtener utilidades:', error);
      this.toastr.error('Error al cargar datos de utilidades');
      terminar(true);
      return EMPTY;
    })
  );
}

onSelect(data: any): void {}
onActivate(data: any): void {}
onDeactivate(data: any): void {}

/**
 * 📊 TRACKING: Registrar interacciones con widgets del dashboard
 * Se ejecuta cuando el usuario hace clic en insights de los widgets
 * @param descripcion Descripción del insight clickeado (ej: "Top Equipos Vendidos - Samsung")
 */
onWidgetInteraction(descripcion: string): void {
  this.tracking.trackAction('DashBoard IA', descripcion).subscribe();
}
}
