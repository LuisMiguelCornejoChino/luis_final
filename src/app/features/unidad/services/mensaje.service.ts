import { Injectable, signal } from '@angular/core';

export type TipoMensaje = 'info' | 'pregunta' | 'advertencia' | 'error';

export interface Mensaje {
  tipo: TipoMensaje;
  texto: string;
  resolver: (aceptado: boolean) => void;
}

/** Cuadros de mensaje estilo VSIAF (reemplazan al MessageBox de Windows). */
@Injectable({ providedIn: 'root' })
export class MensajeService {
  /** Mensaje visible en este momento (lo dibuja <app-mensaje-dialog />). */
  readonly actual = signal<Mensaje | null>(null);

  /** Informa y espera a que el usuario pulse Aceptar. */
  info(texto: string): Promise<void> {
    return this.mostrar('info', texto).then(() => undefined);
  }

  advertencia(texto: string): Promise<void> {
    return this.mostrar('advertencia', texto).then(() => undefined);
  }

  error(texto: string): Promise<void> {
    return this.mostrar('error', texto).then(() => undefined);
  }

  /** Pregunta con Aceptar / Cancelar. Devuelve true si se acepta. */
  confirmar(texto: string): Promise<boolean> {
    return this.mostrar('pregunta', texto);
  }

  responder(aceptado: boolean): void {
    const mensaje = this.actual();
    if (!mensaje) return;
    this.actual.set(null);
    mensaje.resolver(aceptado);
  }

  private mostrar(tipo: TipoMensaje, texto: string): Promise<boolean> {
    this.responder(false); // si había otro abierto, se cierra
    return new Promise<boolean>((resolver) => this.actual.set({ tipo, texto, resolver }));
  }
}