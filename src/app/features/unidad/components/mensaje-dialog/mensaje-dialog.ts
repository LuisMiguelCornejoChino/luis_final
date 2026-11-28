import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { MensajeService, TipoMensaje } from '../../services/mensaje.service';

@Component({
  selector: 'app-mensaje-dialog',
  templateUrl: './mensaje-dialog.html',
  styleUrl: './mensaje-dialog.scss',
})
export class MensajeDialog {
  protected readonly mensajes = inject(MensajeService);
  private readonly aceptar = viewChild<ElementRef<HTMLButtonElement>>('aceptar');

  constructor() {
    // Al abrirse, el foco va al botón Aceptar (Enter acepta).
    effect(() => this.aceptar()?.nativeElement.focus());
  }

  protected simbolo(tipo: TipoMensaje): string {
    return tipo === 'info' ? 'i' : tipo === 'pregunta' ? '?' : '!';
  }
}
