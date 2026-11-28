// import { HttpErrorResponse } from '@angular/common/http';
// import {
//   AfterViewInit, Component, ElementRef, OnInit,
//   inject, input, output, signal, viewChild,
// } from '@angular/core';
// import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// import { Unidad } from '../../models/unidad.model';
// import { UnidadService } from '../../services/unidad.service';

// @Component({
//   selector: 'app-unidad-form-dialog',
//   imports: [ReactiveFormsModule],
//   templateUrl: './unidad-form-dialog.html',
//   styleUrl: './unidad-form-dialog.scss',
// })
// export class UnidadFormDialog implements OnInit, AfterViewInit {
//   private readonly fb = inject(FormBuilder);
//   private readonly service = inject(UnidadService);

//   readonly unidad = input<Unidad | null>(null);   // null = nueva
//   readonly closed = output<void>();
//   readonly saved = output<Unidad>();

//   private readonly codigoInput = viewChild.required<ElementRef<HTMLInputElement>>('codigo');
//   private readonly descripcionInput = viewChild.required<ElementRef<HTMLInputElement>>('descripcion');

//   protected readonly saving = signal(false);
//   protected readonly error = signal<string | null>(null);

//   protected readonly ciudades = [
//     'LA PAZ', 'COCHABAMBA', 'SANTA CRUZ', 'ORURO', 'POTOSI',
//     'SUCRE', 'TARIJA', 'TRINIDAD', 'COBIJA',
//   ];

//   private static readonly NO_BLANCO = Validators.pattern(/\S/);

//   protected readonly form = this.fb.nonNullable.group({
//     unidad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(10)]],
//     descripcion: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(100)]],
//     ciudad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(50)]],
//   });

//   protected get editando(): boolean {
//     return this.unidad() !== null;
//   }

//   ngOnInit(): void {
//     const actual = this.unidad();
//     if (actual) {
//       this.form.setValue(actual);
//       this.form.controls.unidad.disable(); // el código es la clave
//     }
//   }

//   ngAfterViewInit(): void {
//     (this.editando ? this.descripcionInput() : this.codigoInput()).nativeElement.focus();
//   }

//   protected guardar(): void {
//     if (this.form.invalid) {
//       this.form.markAllAsTouched();
//       return;
//     }
//     const actual = this.unidad();
//     const raw = this.form.getRawValue();
//     const datos: Unidad = {
//       unidad: raw.unidad.trim(),
//       descripcion: raw.descripcion.trim(),
//       ciudad: raw.ciudad.trim(),
//     };

//     this.error.set(null);
//     this.saving.set(true);
//     const peticion = actual
//       ? this.service.update(actual.unidad, datos)
//       : this.service.create(datos);

//     peticion.subscribe({
//       next: (guardada) => this.saved.emit(guardada),
//       error: (err: HttpErrorResponse) => {
//         this.saving.set(false);
//         this.error.set(this.mensaje(err));
//       },
//     });
//   }

//   private mensaje(err: HttpErrorResponse): string {
//     switch (err.status) {
//       case 409: return 'Ya existe una unidad con ese código';
//       case 400:
//       case 422: return 'Los datos ingresados no son válidos';
//       case 0: return 'No se pudo conectar con el servidor';
//       default: return 'No se pudo guardar la unidad';
//     }
//   }
// }

// import { HttpErrorResponse } from '@angular/common/http';
// import {
//   AfterViewInit,
//   Component,
//   ElementRef,
//   OnInit,
//   inject,
//   input,
//   output,
//   signal,
//   viewChild,
// } from '@angular/core';
// import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
// import { Unidad } from '../../models/unidad.model';
// import { MensajeService } from '../../services/mensaje.service';
// import { UnidadService } from '../../services/unidad.service';

// @Component({
//   selector: 'app-unidad-form-dialog',
//   imports: [ReactiveFormsModule],
//   templateUrl: './unidad-form-dialog.html',
//   styleUrl: './unidad-form-dialog.scss',
// })
// export class UnidadFormDialog implements OnInit, AfterViewInit {
//   private readonly fb = inject(FormBuilder);
//   private readonly service = inject(UnidadService);
//   private readonly mensajes = inject(MensajeService);

//   /** Unidad a editar; null para crear una nueva. */
//   readonly unidad = input<Unidad | null>(null);
//   /** Entidad que se usa al crear (la de las unidades ya existentes). */
//   readonly entidadPorDefecto = input('');
//   readonly closed = output<void>();
//   readonly saved = output<Unidad>();

//   private readonly entidadInput = viewChild<ElementRef<HTMLInputElement>>('entidad');
//   private readonly codigoInput = viewChild.required<ElementRef<HTMLInputElement>>('codigo');
//   private readonly descripcionInput =
//     viewChild.required<ElementRef<HTMLTextAreaElement>>('descripcion');

//   protected readonly saving = signal(false);

//   protected readonly ciudades = [
//     'LA PAZ',
//     'COCHABAMBA',
//     'SANTA CRUZ',
//     'ORURO',
//     'POTOSI',
//     'SUCRE',
//     'TARIJA',
//     'TRINIDAD',
//     'COBIJA',
//     'LITORAL',
//   ];

//   private static readonly NO_BLANCO = Validators.pattern(/\S/);

//   protected readonly form = this.fb.nonNullable.group({
//     entidad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(4)]],
//     unidad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(5)]],
//     ciudad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(20)]],
//     descripcion: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(120)]],
//   });

//   protected get editando(): boolean {
//     return this.unidad() !== null;
//   }

//   /** La entidad solo se pide si no se puede deducir de las unidades existentes. */
//   protected get mostrarEntidad(): boolean {
//     return !this.editando && !this.entidadPorDefecto();
//   }

//   ngOnInit(): void {
//     const actual = this.unidad();
//     if (actual) {
//       this.form.patchValue({
//         entidad: actual.entidad,
//         unidad: actual.unidad,
//         ciudad: actual.ciudad,
//         descripcion: actual.descripcion,
//       });
//       // entidad + unidad son la clave: no se editan
//       this.form.controls.entidad.disable();
//       this.form.controls.unidad.disable();
//     } else if (this.entidadPorDefecto()) {
//       this.form.controls.entidad.setValue(this.entidadPorDefecto());
//     }
//   }

//   ngAfterViewInit(): void {
//     const campo: ElementRef<HTMLElement> | undefined = this.editando
//       ? this.descripcionInput()
//       : this.mostrarEntidad
//         ? this.entidadInput()
//         : this.codigoInput();
//     campo?.nativeElement.focus();
//   }

//   protected grabar(): void {
//     if (this.form.invalid) {
//       this.form.markAllAsTouched();
//       void this.mensajes.advertencia('Debe llenar todos los campos');
//       return;
//     }
//     const actual = this.unidad();
//     const raw = this.form.getRawValue();
//     const datos: Unidad = {
//       estadoUni: actual?.estadoUni,
//       entidad: raw.entidad.trim(),
//       unidad: raw.unidad.trim(),
//       ciudad: raw.ciudad.trim(),
//       descripcion: raw.descripcion.trim(),
//     };

//     this.saving.set(true);
//     const peticion = actual
//       ? this.service.update(actual, datos)
//       : this.service.create(datos);

//     peticion.subscribe({
//       next: async (guardada) => {
//         await this.mensajes.info('Los datos fueron ingresados correctamente');
//         this.saved.emit(guardada);
//       },
//       error: (err: HttpErrorResponse) => {
//         this.saving.set(false);
//         void this.mensajes.error(this.mensajeDeError(err));
//       },
//     });
//   }

//   private mensajeDeError(err: HttpErrorResponse): string {
//     switch (err.status) {
//       case 409:
//         return 'Ya existe una unidad administrativa con ese código';
//       case 400:
//       case 422:
//         return 'Los datos ingresados no son válidos';
//       case 0:
//         return 'No se pudo conectar con el servidor';
//       default:
//         return 'No se pudo grabar la unidad administrativa';
//     }
//   }
// }


import { HttpErrorResponse } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Unidad, claveUnidad } from '../../models/unidad.model';
import { MensajeService } from '../../services/mensaje.service';
import { CodigoNoModificableError, UnidadService } from '../../services/unidad.service';

/** Entidad que se usa al crear cuando la tabla está vacía (poner el código de tu entidad). */
const ENTIDAD_PREDETERMINADA = '';
@Component({
  selector: 'app-unidad-form-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './unidad-form-dialog.html',
  styleUrl: './unidad-form-dialog.scss',
})
export class UnidadFormDialog implements OnInit, AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(UnidadService);
  private readonly mensajes = inject(MensajeService);

  /** Unidad a editar; null para crear una nueva. */
  readonly unidad = input<Unidad | null>(null);
  /** Entidad que se usa al crear (la de las unidades ya existentes). */
  readonly entidadPorDefecto = input('');
  /** Unidades ya existentes (para evitar códigos repetidos). */
  readonly existentes = input<Unidad[]>([]);
  readonly closed = output<void>();
  readonly saved = output<Unidad>();

  // private readonly entidadInput = viewChild<ElementRef<HTMLInputElement>>('entidad');
  private readonly codigoInput = viewChild.required<ElementRef<HTMLInputElement>>('codigo');
  private readonly descripcionInput =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('descripcion');

  protected readonly saving = signal(false);

  protected readonly ciudades = [
    'LA PAZ',
    'COCHABAMBA',
    'SANTA CRUZ',
    'ORURO',
    'POTOSI',
    'SUCRE',
    'TARIJA',
    'TRINIDAD',
    'COBIJA',
    'LITORAL',
  ];

  private static readonly NO_BLANCO = Validators.pattern(/\S/);

  protected readonly form = this.fb.nonNullable.group({
    // entidad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(4)]],
    entidad: ['', [Validators.maxLength(4)]],
    unidad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(5)]],
    ciudad: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(20)]],
    descripcion: ['', [Validators.required, UnidadFormDialog.NO_BLANCO, Validators.maxLength(120)]],
  });

  protected get editando(): boolean {
    return this.unidad() !== null;
  }

  /** La entidad solo se pide si no se puede deducir de las unidades existentes. */
  // protected get mostrarEntidad(): boolean {
  //   return !this.editando && !this.entidadPorDefecto();
  // }

  ngOnInit(): void {
    const actual = this.unidad();
    if (actual) {
      this.form.patchValue({
        entidad: actual.entidad,
        unidad: actual.unidad,
        ciudad: actual.ciudad,
        descripcion: actual.descripcion,
      });
      // La entidad no se muestra ni se edita; el código de la unidad sí se puede cambiar.
      this.form.controls.entidad.disable();
    // } else if (this.entidadPorDefecto()) {
    //   this.form.controls.entidad.setValue(this.entidadPorDefecto());
    // }

    } else {
  this.form.controls.entidad.setValue(this.entidadPorDefecto() || ENTIDAD_PREDETERMINADA);
}
  }

  ngAfterViewInit(): void {
  (this.editando ? this.descripcionInput() : this.codigoInput()).nativeElement.focus();
}
  // ngAfterViewInit(): void {
  //   const campo: ElementRef<HTMLElement> | undefined = this.editando
  //     ? this.descripcionInput()
  //     : this.mostrarEntidad
  //       ? this.entidadInput()
  //       : this.codigoInput();
  //   campo?.nativeElement.focus();
  // }

  protected grabar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      void this.mensajes.advertencia('Debe llenar todos los campos');
      return;
    }
    const actual = this.unidad();
    const raw = this.form.getRawValue();
    const datos: Unidad = {
      estadoUni: actual?.estadoUni,
      entidad: raw.entidad.trim(),
      unidad: raw.unidad.trim(),
      ciudad: raw.ciudad.trim(),
      descripcion: raw.descripcion.trim(),
    };

    const cambiaClave = !actual || claveUnidad(actual) !== claveUnidad(datos);
    if (cambiaClave && this.existentes().some((u) => claveUnidad(u) === claveUnidad(datos))) {
      void this.mensajes.error('Ya existe una unidad administrativa con ese código');
      return;
    }

    this.saving.set(true);
    const peticion = actual
      ? this.service.update(actual, datos)
      : this.service.create(datos);

    peticion.subscribe({
      next: async (guardada) => {
        await this.mensajes.info('Los datos fueron ingresados correctamente');
        this.saved.emit(guardada);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        void this.mensajes.error(this.mensajeDeError(err));
      },
    });
  }

  private mensajeDeError(err: unknown): string {
    if (err instanceof CodigoNoModificableError) {
      return 'No se puede cambiar el código: la unidad administrativa tiene datos asociados';
    }
    const status = err instanceof HttpErrorResponse ? err.status : -1;
    switch (status) {
      case 409:
        return 'Ya existe una unidad administrativa con ese código';
      case 400:
      case 422:
        return 'Los datos ingresados no son válidos';
      case 0:
        return 'No se pudo conectar con el servidor';
      default:
        return 'No se pudo grabar la unidad administrativa';
    }
  }
}
