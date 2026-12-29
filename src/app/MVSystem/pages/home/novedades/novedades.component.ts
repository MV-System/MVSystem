import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { Aviso, AvisosService } from 'src/app/core/services/avisos.service';

/**
 * Muestra a cada usuario los avisos y novedades que le corresponden y todavia no ha visto:
 * al entrar y, mientras tenga el sistema abierto, cada cierto tiempo.
 */
@Component({
  selector: 'app-novedades',
  templateUrl: './novedades.component.html',
  styleUrls: ['./novedades.component.css']
})
export class NovedadesComponent implements OnInit, OnDestroy {

  show = false;
  avisos: Aviso[] = [];

  private readonly esperaInicialMs = 2500; // despues del mensaje de bienvenida
  private readonly consultaMs = 45 * 1000;
  private temporizadorInicial: any;
  private temporizador: any;

  // Rendimiento (h): con la pestaña oculta no se consulta; al volver se consulta una vez y se retoma el ciclo
  private alCambiarVisibilidad = () => this.document.hidden ? this.pausar() : this.reanudar();

  constructor(private avisosService: AvisosService, @Inject(DOCUMENT) private document: Document) { }

  ngOnInit(): void {
    this.temporizadorInicial = setTimeout(() => this.consultar(), this.esperaInicialMs);
    if (!this.document.hidden) {
      this.iniciarCiclo();
    }
    this.document.addEventListener('visibilitychange', this.alCambiarVisibilidad);
  }

  ngOnDestroy(): void {
    clearTimeout(this.temporizadorInicial);
    this.pausar();
    this.document.removeEventListener('visibilitychange', this.alCambiarVisibilidad);
  }

  private iniciarCiclo(): void {
    clearInterval(this.temporizador);
    this.temporizador = setInterval(() => this.consultar(), this.consultaMs);
  }

  private pausar(): void {
    clearInterval(this.temporizador);
    this.temporizador = null;
  }

  private reanudar(): void {
    if (this.temporizador) return;
    this.consultar();
    this.iniciarCiclo();
  }

  get hayUrgente(): boolean {
    return this.avisos.some(a => a.prioridad === 'U');
  }

  get titulo(): string {
    if (this.avisos.length === 1 && this.avisos[0].tipo === 'AVISO') return 'Aviso importante';
    if (this.avisos.length === 1 && this.avisos[0].tipo === 'COBRO') return 'Recordatorio de pago';
    return this.avisos.every(a => a.tipo === 'NOVEDAD') ? 'Novedades del sistema' : 'Avisos del sistema';
  }

  entendido(): void {
    const ids = this.avisos.map(a => a.idAviso);
    this.show = false;
    this.avisos = [];
    // Si no se pudo guardar, el aviso volvera a salir en la proxima consulta
    this.avisosService.marcarVistos(ids).subscribe({ error: () => { } });
  }

  private consultar(): void {
    if (!localStorage.getItem('token') || this.document.hidden) return;
    this.avisosService.pendientes().subscribe({
      next: lista => {
        const nuevos = (lista || []).filter(a => !this.avisos.some(v => v.idAviso === a.idAviso));
        if (nuevos.length === 0) return;
        // Los urgentes primero, y los mas recientes antes
        this.avisos = [...this.avisos, ...nuevos].sort((a, b) =>
          (a.prioridad === b.prioridad ? 0 : a.prioridad === 'U' ? -1 : 1) || b.fechaInicio.localeCompare(a.fechaInicio));
        this.show = true;
      },
      error: () => { }
    });
  }
}
