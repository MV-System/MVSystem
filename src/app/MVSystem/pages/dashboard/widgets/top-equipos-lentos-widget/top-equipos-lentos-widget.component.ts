import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { ValidatorPermissionService } from 'src/app/core/services/validator-permission.service';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { EquipoService } from 'src/app/core/services/equipo.service';
import { LoginService } from 'src/app/auth/login.service';
import { EquipoDisponible } from 'src/app/core/interfaces/equipo.interface';
import { DashboardEquipoLentoResumen } from 'src/app/core/interfaces/dashboard-ia.interface';
import { formatearMonto, formatearNumero } from 'src/app/core/utils/formato';

interface TopEquipoLentoInsight {
  modelo: string;
  diasPromedio: number;
  cantidadEquipos: number;
  costoTotal: number;
  almacen: string;
  categoriaRotacion: 'critico' | 'advertencia' | 'aceptable';
  sugerencia: string;
  equipos: EquipoDisponible[]; // Para el detalle
}

@Component({
  selector: 'app-top-equipos-lentos-widget',
  templateUrl: './top-equipos-lentos-widget.component.html',
  styleUrls: ['./top-equipos-lentos-widget.component.css']
})
export class TopEquiposLentosWidgetComponent implements OnInit, OnDestroy {

  @Input() fechaInicio: string = '';
  @Input() fechaFinal: string = '';
  @Input() limite: number = 5;
  @Input() titulo: string = 'Top 5 Equipos con Más Tiempo en Inventario';

  @Output() equipoLentoClicked = new EventEmitter<string>(); // Emitir cuando el usuario hace click en un equipo lento
  /** Avisa al Dashboard que termino la carga (bien o con error), para escalonar las demas consultas. */
  @Output() cargaTerminada = new EventEmitter<void>();

  topEquiposLentos: TopEquipoLentoInsight[] = [];
  cargandoDetalle = false;
  errorDetalle = false;
  private detalleSubscription?: Subscription;
  modeloSeleccionado: TopEquipoLentoInsight | null = null;
  equiposDelModelo: EquipoDisponible[] = [];
  mostrarDetalle: boolean = false;

  isLoading: boolean = false;
  hasError: boolean = false;
  errorMessage: string = '';

  // Mensajes inteligentes para loading
  private mensajesDisponibles = [
    {
      titulo: '🧠 Estoy analizando tu inventario, dame un momento…',
      subtitulo: 'Estoy identificando qué equipos llevan más tiempo sin venderse.'
    },
    {
      titulo: '🔍 Estoy revisando el tiempo de permanencia, espera…',
      subtitulo: 'Estoy calculando cuánto tiempo lleva cada modelo en tu almacén.'
    },
    {
      titulo: '📊 Estoy calculando días de inventario, ya casi…',
      subtitulo: 'Estoy detectando equipos que necesitan atención urgente.'
    },
    {
      titulo: '💡 Voy a mostrarte equipos estancados, dame un chance…',
      subtitulo: 'Estoy analizando cuáles equipos están afectando tu capital de trabajo.'
    },
    {
      titulo: '🎯 Estoy detectando inventario de lenta rotación, no tardo…',
      subtitulo: 'Estoy identificando oportunidades de descuentos y promociones.'
    },
    {
      titulo: '✨ Voy a generar análisis de antigüedad, un segundo…',
      subtitulo: 'Estoy organizando los datos por tiempo de permanencia en stock.'
    },
    {
      titulo: '⚙️ Estoy conectando con tu inventario actual, dame un momento…',
      subtitulo: 'Estoy validando fechas de registro para darte información exacta.'
    },
    {
      titulo: '📌 Validando tiempos de rotación…',
      subtitulo: 'Estoy asegurándome de que cada cálculo sea preciso y útil para ti.'
    },
    {
      titulo: '🚀 Optimizando el análisis de inventario…',
      subtitulo: 'Estoy maximizando la velocidad para mostrarte los resultados rápido.'
    }
  ];

  mensajeCarga = this.mensajesDisponibles[0];

  private destroy$ = new Subject<void>();

  constructor(
    private equipoService: EquipoService,
    private loginService: LoginService,
    private validatorPermissionService: ValidatorPermissionService
  ) { }

  puedeVerCosto(): boolean {
    return this.validatorPermissionService.validateUserRole("EQP_VER_COSTO");
  }

  ngOnInit(): void {
    this.seleccionarMensajeAleatorio();
    this.cargarTopEquiposLentos();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  cargarTopEquiposLentos(): void {
    this.isLoading = true;
    this.hasError = false;

    // Rendimiento (Fase 3): la base devuelve el top ya agrupado (antes se traian todos los equipos disponibles
    // con pageSize 999999 y se agrupaban aqui). Los dias se cuentan hasta la hora local del navegador, como antes.
    this.equipoService.getDashboardEquiposLentos(this.ahoraLocal(), this.limite, 4)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resumen) => {
          this.topEquiposLentos = (resumen || []).map(r => this.construirInsight(r));
          this.isLoading = false;
          this.cargaTerminada.emit();
        },
        error: (error) => {
          console.error('[TopEquiposLentosWidget] Error al cargar equipos:', error);
          this.hasError = true;
          this.errorMessage = 'Error al cargar datos. Intente nuevamente.';
          this.isLoading = false;
          this.cargaTerminada.emit();
        }
      });
  }

  /** Insight de un modelo con los totales de la base; misma categoria y sugerencia que analizarTiempoEnInventario. */
  private construirInsight(r: DashboardEquipoLentoResumen): TopEquipoLentoInsight {
    const { categoria, sugerencia } = this.categorizar(r.diasPromedio);
    return {
      modelo: r.modelo,
      diasPromedio: r.diasPromedio,
      cantidadEquipos: r.cantidadEquipos,
      costoTotal: r.costoTotal,
      almacen: r.almacen || 'N/A',
      categoriaRotacion: categoria,
      sugerencia,
      equipos: [] // se piden al abrir el detalle
    };
  }

  private categorizar(diasPromedio: number): { categoria: 'critico' | 'advertencia' | 'aceptable'; sugerencia: string } {
    if (diasPromedio > 180) {
      return { categoria: 'critico', sugerencia: 'Aplica descuento agresivo o considera devolución al suplidor' };
    }
    if (diasPromedio > 90) {
      return { categoria: 'advertencia', sugerencia: 'Considera promoción o bundle para acelerar la venta' };
    }
    return { categoria: 'aceptable', sugerencia: 'Rotación normal, mantén el seguimiento' };
  }

  /** Fecha y hora local (yyyy-MM-ddTHH:mm:ss), la misma referencia que usaba calcularDiasEnInventario. */
  private ahoraLocal(): string {
    const d = new Date();
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}T${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
  }

  analizarTiempoEnInventario(equipos: EquipoDisponible[]): TopEquipoLentoInsight[] {
    // Agrupar por modelo
    const modeloMap = new Map<string, EquipoDisponible[]>();

    equipos.forEach(equipo => {
      const modelo = equipo.descripcion || 'Sin modelo';
      if (!modeloMap.has(modelo)) {
        modeloMap.set(modelo, []);
      }
      modeloMap.get(modelo)!.push(equipo);
    });

    // Calcular métricas por modelo
    const insights: TopEquipoLentoInsight[] = [];

    modeloMap.forEach((equiposModelo, modelo) => {
      const diasTotales = equiposModelo.reduce((sum, eq) => {
        return sum + this.calcularDiasEnInventario(eq.fecharegistro);
      }, 0);

      const diasPromedio = Math.round(diasTotales / equiposModelo.length);
      const costoTotal = equiposModelo.reduce((sum, eq) => sum + (eq.costoEquipo || 0), 0);
      const almacen = equiposModelo[0].descripcionAlmacen || 'N/A';

      // Categorizar según días
      let categoria: 'critico' | 'advertencia' | 'aceptable';
      let sugerencia: string;

      if (diasPromedio > 180) {
        categoria = 'critico';
        sugerencia = 'Aplica descuento agresivo o considera devolución al suplidor';
      } else if (diasPromedio > 90) {
        categoria = 'advertencia';
        sugerencia = 'Considera promoción o bundle para acelerar la venta';
      } else {
        categoria = 'aceptable';
        sugerencia = 'Rotación normal, mantén el seguimiento';
      }

      insights.push({
        modelo,
        diasPromedio,
        cantidadEquipos: equiposModelo.length,
        costoTotal,
        almacen,
        categoriaRotacion: categoria,
        sugerencia,
        equipos: equiposModelo
      });
    });

    // Ordenar por días promedio (descendente) y tomar top 5
    return insights
      .sort((a, b) => b.diasPromedio - a.diasPromedio)
      .slice(0, this.limite);
  }

  calcularDiasEnInventario(fechaRegistro: string): number {
    if (!fechaRegistro) return 0;

    const hoy = new Date();
    const fecha = new Date(fechaRegistro);
    const diferencia = hoy.getTime() - fecha.getTime();
    return Math.floor(diferencia / (1000 * 60 * 60 * 24));
  }

  refrescar(): void {
    this.cargarTopEquiposLentos();
  }

  formatNumber(value: number): string {
    return formatearNumero(value, 0);
  }

  formatCurrency(value: number): string {
    return formatearMonto(value, 0);
  }

  getCategoriaClass(categoria: string): string {
    const clases: { [key: string]: string } = {
      'critico': 'categoria-critico',
      'advertencia': 'categoria-advertencia',
      'aceptable': 'categoria-aceptable'
    };
    return clases[categoria] || 'categoria-aceptable';
  }

  getCategoriaIcon(categoria: string): string {
    const iconos: { [key: string]: string } = {
      'critico': 'bi-exclamation-triangle-fill',
      'advertencia': 'bi-exclamation-circle-fill',
      'aceptable': 'bi-check-circle-fill'
    };
    return iconos[categoria] || 'bi-dash-circle';
  }

  getCategoriaTexto(categoria: string): string {
    const textos: { [key: string]: string } = {
      'critico': 'Crítico',
      'advertencia': 'Advertencia',
      'aceptable': 'Aceptable'
    };
    return textos[categoria] || categoria;
  }

  getRankingClass(ranking: number): string {
    if (ranking === 1) return 'rank-gold';
    if (ranking === 2) return 'rank-silver';
    if (ranking === 3) return 'rank-bronze';
    return 'rank-default';
  }

  getRankingCompactClass(ranking: number): string {
    if (ranking === 1) return 'ranking-gold';
    if (ranking === 2) return 'ranking-silver';
    if (ranking === 3) return 'ranking-bronze';
    return 'ranking-default';
  }

  private seleccionarMensajeAleatorio(): void {
    const indiceAleatorio = Math.floor(Math.random() * this.mensajesDisponibles.length);
    this.mensajeCarga = this.mensajesDisponibles[indiceAleatorio];
  }

  // Rendimiento (Fase 3): los equipos del modelo se piden solo al abrir el detalle (mismo grupo exacto, orden por número)
  verDetalleModelo(modelo: TopEquipoLentoInsight): void {
    this.modeloSeleccionado = modelo;
    this.equiposDelModelo = [];
    this.cargandoDetalle = true;
    this.errorDetalle = false;
    this.mostrarDetalle = true;

    this.detalleSubscription?.unsubscribe();
    this.detalleSubscription = this.equipoService.getDashboardEquiposLentosDetalle(modelo.modelo, 4)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (equipos) => {
          modelo.equipos = equipos || [];
          this.equiposDelModelo = modelo.equipos;
          this.cargandoDetalle = false;
        },
        error: () => {
          this.cargandoDetalle = false;
          this.errorDetalle = true;
        }
      });

    // 📊 Emitir evento para tracking en el componente padre
    this.equipoLentoClicked.emit(`Top Equipos Lentos - ${modelo.modelo}`);
  }

  cerrarDetalle(): void {
    this.detalleSubscription?.unsubscribe();
    this.cargandoDetalle = false;
    this.mostrarDetalle = false;
    this.modeloSeleccionado = null;
    this.equiposDelModelo = [];
  }

  formatearFechaDetalle(fecha: string): string {
    if (!fecha) return 'N/A';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-DO', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  }

  getDiasTexto(dias: number): string {
    if (dias === 1) return '1 día';
    if (dias < 30) return `${dias} días`;
    if (dias < 60) return `${Math.floor(dias / 30)} mes`;
    if (dias < 365) return `${Math.floor(dias / 30)} meses`;
    const años = Math.floor(dias / 365);
    const mesesRestantes = Math.floor((dias % 365) / 30);
    if (mesesRestantes === 0) return `${años} ${años === 1 ? 'año' : 'años'}`;
    return `${años} ${años === 1 ? 'año' : 'años'} y ${mesesRestantes} ${mesesRestantes === 1 ? 'mes' : 'meses'}`;
  }
}
