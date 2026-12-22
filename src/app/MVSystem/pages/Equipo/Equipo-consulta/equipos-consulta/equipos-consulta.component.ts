import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ValidatorPermissionService } from 'src/app/core/services/validator-permission.service';

type VistaEquipos = 'DISPONIBLES' | 'VENDIDOS';

/**
 * Una sola pantalla de consulta de equipos: Disponibles | Vendidos, según el permiso del usuario.
 * Reutiliza las dos consultas existentes sin cambiarlas. Las rutas viejas (Disponible y Vendidos)
 * abren esta pantalla con su vista ya elegida, así el menú actual sigue funcionando igual.
 */
@Component({
  selector: 'app-equipos-consulta',
  templateUrl: './equipos-consulta.component.html'
})
export class EquiposConsultaComponent implements OnInit {

  vista: VistaEquipos = 'DISPONIBLES';

  constructor(
    private route: ActivatedRoute,
    private validatorPermissionService: ValidatorPermissionService
  ) { }

  ngOnInit(): void {
    const vistaRuta = this.route.snapshot.data['vista'] as VistaEquipos | undefined;
    if (vistaRuta) { this.vista = vistaRuta; }
    // Si el usuario no tiene permiso para la vista elegida pero sí para la otra, se abre la otra.
    if (this.vista === 'DISPONIBLES' && !this.verDisponibles && this.verVendidos) { this.vista = 'VENDIDOS'; }
    if (this.vista === 'VENDIDOS' && !this.verVendidos && this.verDisponibles) { this.vista = 'DISPONIBLES'; }
  }

  get verDisponibles(): boolean {
    return this.validatorPermissionService.validateUserRole('MNU_CONS_EQUIPOS');
  }

  get verVendidos(): boolean {
    return this.validatorPermissionService.validateUserRole('equiposVendidosMenu');
  }
}
