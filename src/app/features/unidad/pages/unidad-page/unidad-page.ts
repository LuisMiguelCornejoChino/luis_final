// import { Component, inject } from '@angular/core';
// import { Router } from '@angular/router';
// import { AuthService } from '@core/auth/auth.service';
// import { UnidadAdminDialog } from '../../components/unidad-admin-dialog/unidad-admin-dialog';
// import { Unidad } from '../../models/unidad.model';

// @Component({
//   selector: 'app-unidad-page',
//   imports: [UnidadAdminDialog],
//   template: '<app-unidad-admin-dialog (closed)="salir()" (selected)="seleccionar($event)" />',
// })
// export class UnidadPage {
//   private readonly router = inject(Router);
//   private readonly auth = inject(AuthService);

//   protected salir(): void {
//     this.router.navigateByUrl('/home');
//   }

//   protected seleccionar(unidad: Unidad): void {
//     this.auth.setUnidad({ codigo: unidad.unidad, nombre: unidad.descripcion });
//     this.salir();
//   }
// }

import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/auth.service';
import { UnidadAdminDialog } from '../../components/unidad-admin-dialog/unidad-admin-dialog';
import { Unidad } from '../../models/unidad.model';
import { ToastService } from '../../services/toast.service';

/** Ruta /unidad: muestra la ventana "Unidad Administrativa" sobre la pantalla principal. */
@Component({
  selector: 'app-unidad-page',
  imports: [UnidadAdminDialog],
  template: '<app-unidad-admin-dialog (closed)="salir()" (selected)="seleccionar($event)" />',
})
export class UnidadPage {
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  protected salir(): void {
    void this.router.navigateByUrl('/home');
  }

  protected seleccionar(unidad: Unidad): void {
    this.auth.setUnidad({ codigo: unidad.unidad, nombre: unidad.descripcion });
    // Vuelve a la pantalla principal y ahí avisa (arriba a la derecha, como VSIAF).
    void this.router
      .navigateByUrl('/home')
      .then(() => this.toast.mostrar('Se cambio la Unidad Administrativa.'));
  }
}
