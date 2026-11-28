import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

/**
 * Aviso flotante arriba a la derecha (como el de VSIAF al cambiar de unidad).
 * Se dibuja directamente en <body>, así sigue visible aunque cambie la página.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly document = inject(DOCUMENT);
  private caja: HTMLElement | null = null;
  private temporizador: ReturnType<typeof setTimeout> | undefined;

  mostrar(texto: string, duracionMs = 3500): void {
    this.cerrar();

    const caja = this.document.createElement('div');
    caja.setAttribute('role', 'status');
    caja.setAttribute('aria-live', 'polite');
    Object.assign(caja.style, {
      position: 'fixed',
      top: '64px',
      right: '16px',
      zIndex: '30',
      padding: '3px',
      background: '#f0f0f0',
      border: '1px solid #7a7a7a',
      boxShadow: '3px 3px 6px rgb(0 0 0 / 40%)',
      font: '12px Tahoma, Verdana, Arial, sans-serif',
      color: '#000',
      cursor: 'default',
    });

    const interior = this.document.createElement('div');
    Object.assign(interior.style, {
      padding: '8px 12px',
      border: '1px solid',
      borderColor: '#a0a0a0 #fff #fff #a0a0a0',
      background: '#f5f5f5',
    });
    interior.textContent = texto;

    caja.appendChild(interior);
    caja.addEventListener('click', () => this.cerrar());
    this.document.body.appendChild(caja);

    this.caja = caja;
    this.temporizador = setTimeout(() => this.cerrar(), duracionMs);
  }

  cerrar(): void {
    clearTimeout(this.temporizador);
    this.caja?.remove();
    this.caja = null;
  }
}
