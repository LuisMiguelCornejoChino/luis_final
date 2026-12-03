// import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// import { Injectable, inject, signal } from '@angular/core';
// import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
// import { API_BASE_URL } from '@core/config/api.config';
// import { Unidad } from '../models/unidad.model';

// interface UnidadDto { codigo: string; descripcion: string; ciudad: string; }

// const toUnidad = (d: UnidadDto): Unidad => ({ unidad: d.codigo, descripcion: d.descripcion, ciudad: d.ciudad });
// const toDto = (u: Unidad): UnidadDto => ({ codigo: u.unidad, descripcion: u.descripcion, ciudad: u.ciudad });

// const DEMO_UNIDADES: Unidad[] = [
//   { unidad: '23', descripcion: '23ACTIVOS', ciudad: 'LA PAZ' },
//   { unidad: '34', descripcion: 'CARRERA DE ING DE SISTEMAS', ciudad: 'POTOSI' },
//   { unidad: 'fj', descripcion: 'FJ ACTIVOS FIJOS', ciudad: 'POTOSI' },
//   { unidad: 'siste', descripcion: 'CARRERA ING SISTEMAS', ciudad: 'POTOSI' },
// ];
// const SIN_BACKEND = [0, 404, 502, 503, 504];

// @Injectable({ providedIn: 'root' })
// export class UnidadService {
//   private readonly http = inject(HttpClient);
//   private readonly url = `${inject(API_BASE_URL)}/unidades`;
//   private demoStore: Unidad[] = [...DEMO_UNIDADES];
//   readonly modoDemo = signal(false);

//   list(): Observable<Unidad[]> {
//     return this.http.get<UnidadDto[]>(this.url).pipe(
//       map((l) => l.map(toUnidad)),
//       tap(() => this.modoDemo.set(false)),
//       catchError((err: HttpErrorResponse) => {
//         if (DEMO_MODE && SIN_BACKEND.includes(err.status)) {
//           this.modoDemo.set(true);
//           return of([...this.demoStore]);
//         }
//         return throwError(() => err);
//       }),
//     );
//   }

//   create(unidad: Unidad): Observable<Unidad> {
//     if (this.modoDemo()) {
//       if (this.demoStore.some((u) => u.unidad === unidad.unidad)) {
//         return throwError(() => new HttpErrorResponse({ status: 409 }));
//       }
//       this.demoStore = [...this.demoStore, unidad];
//       return of(unidad);
//     }
//     return this.http.post<UnidadDto>(this.url, toDto(unidad)).pipe(map(toUnidad));
//   }

//   update(codigo: string, unidad: Unidad): Observable<Unidad> {
//     if (this.modoDemo()) {
//       this.demoStore = this.demoStore.map((u) => (u.unidad === codigo ? unidad : u));
//       return of(unidad);
//     }
//     return this.http
//       .put<UnidadDto>(`${this.url}/${encodeURIComponent(codigo)}`, toDto(unidad))
//       .pipe(map(toUnidad));
//   }

//   remove(codigo: string): Observable<void> {
//     if (this.modoDemo()) {
//       this.demoStore = this.demoStore.filter((u) => u.unidad !== codigo);
//       return of(undefined);
//     }
//     return this.http.delete<void>(`${this.url}/${encodeURIComponent(codigo)}`);
//   }
// }


// import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// import { Injectable, inject, signal } from '@angular/core';
// import { Observable, catchError, map, of, tap, throwError } from 'rxjs';
// import { API_BASE_URL } from '@core/config/api.config';
// import { Unidad, claveUnidad } from '../models/unidad.model';

// /** UnidadAdminResponse / UnidadAdminRequest del Swagger. */
// interface UnidadDto {
//   entidad: string;
//   unidad: string;
//   descrip: string;
//   ciudad?: string | null;
//   estadoUni?: number | null;
// }

// /** PageResponseUnidadAdminResponse del Swagger. */
// interface PageDto {
//   content: UnidadDto[];
// }

// const toUnidad = (d: UnidadDto): Unidad => ({
//   entidad: d.entidad ?? '',
//   unidad: d.unidad ?? '',
//   descripcion: d.descrip ?? '',
//   ciudad: d.ciudad ?? '',
//   estadoUni: d.estadoUni ?? undefined,
// });

// const toRequest = (u: Unidad): UnidadDto => ({
//   entidad: u.entidad,
//   unidad: u.unidad,
//   descrip: u.descripcion,
//   ciudad: u.ciudad,
//   ...(u.estadoUni !== undefined ? { estadoUni: u.estadoUni } : {}),
// });

// /** Datos de ejemplo para builds "demo"/"development" cuando no hay backend. */
// const DEMO_UNIDADES: Unidad[] = [
//   { entidad: '1', unidad: '23', descripcion: '23ACTIVOS', ciudad: 'LA PAZ' },
//   { entidad: '1', unidad: '34', descripcion: 'CARRERA DE ING DE SISTEMAS', ciudad: 'POTOSI' },
//   { entidad: '1', unidad: 'fj', descripcion: 'FJ ACTIVOS FIJOS', ciudad: 'POTOSI' },
//   { entidad: '1', unidad: 'siste', descripcion: 'CARRERA ING SISTEMAS', ciudad: 'POTOSI' },
// ];

// /** Estados HTTP que indican "no hay backend disponible". */
// const SIN_BACKEND = [0, 404, 502, 503, 504];

// /**
//  * CRUD de unidades administrativas contra el backend (Swagger):
//  *   GET    /api/unidades                      (paginado)
//  *   POST   /api/unidades
//  *   PUT    /api/unidades/{entidad}/{unidad}
//  *   DELETE /api/unidades/{entidad}/{unidad}
//  *
//  * Solo en builds con DEMO_MODE, si el backend no responde se trabaja con
//  * datos en memoria (se avisa en pantalla con `modoDemo`).
//  */
// @Injectable({ providedIn: 'root' })
// export class UnidadService {
//   private readonly http = inject(HttpClient);
//   private readonly url = `${inject(API_BASE_URL)}/unidades`;
//   private demoStore: Unidad[] = [...DEMO_UNIDADES];

//   /** true cuando la última carga no pudo usar el backend. */
//   readonly modoDemo = signal(false);

//   private urlDe(u: Pick<Unidad, 'entidad' | 'unidad'>): string {
//     return `${this.url}/${encodeURIComponent(u.entidad)}/${encodeURIComponent(u.unidad)}`;
//   }

//   list(): Observable<Unidad[]> {
//     return this.http.get<PageDto>(this.url, { params: { page: 0, size: 500 } }).pipe(
//       map((pagina) => pagina.content.map(toUnidad)),
//       tap(() => this.modoDemo.set(false)),
//       catchError((err: HttpErrorResponse) => {
//         if (DEMO_MODE && SIN_BACKEND.includes(err.status)) {
//           this.modoDemo.set(true);
//           return of([...this.demoStore]);
//         }
//         return throwError(() => err);
//       }),
//     );
//   }

//   create(unidad: Unidad): Observable<Unidad> {
//     if (this.modoDemo()) {
//       if (this.demoStore.some((u) => claveUnidad(u) === claveUnidad(unidad))) {
//         return throwError(() => new HttpErrorResponse({ status: 409 }));
//       }
//       this.demoStore = [...this.demoStore, unidad];
//       return of(unidad);
//     }
//     return this.http.post<UnidadDto>(this.url, toRequest(unidad)).pipe(map(toUnidad));
//   }

//   update(original: Unidad, unidad: Unidad): Observable<Unidad> {
//     if (this.modoDemo()) {
//       this.demoStore = this.demoStore.map((u) =>
//         claveUnidad(u) === claveUnidad(original) ? unidad : u,
//       );
//       return of(unidad);
//     }
//     return this.http.put<UnidadDto>(this.urlDe(original), toRequest(unidad)).pipe(map(toUnidad));
//   }

//   remove(unidad: Unidad): Observable<void> {
//     if (this.modoDemo()) {
//       this.demoStore = this.demoStore.filter((u) => claveUnidad(u) !== claveUnidad(unidad));
//       return of(undefined);
//     }
//     return this.http.delete<void>(this.urlDe(unidad));
//   }
// }



// import { HttpClient, HttpErrorResponse } from '@angular/common/http';
// import { Injectable, inject, signal } from '@angular/core';
// import { Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';
// import { API_BASE_URL } from '@core/config/api.config';
// import { Unidad, claveUnidad } from '../models/unidad.model';

// /** UnidadAdminResponse / UnidadAdminRequest del Swagger. */
// interface UnidadDto {
//   entidad: string;
//   unidad: string;
//   descrip: string;
//   ciudad?: string | null;
//   estadoUni?: number | null;
// }

// /** PageResponseUnidadAdminResponse del Swagger. */
// interface PageDto {
//   content: UnidadDto[];
// }

// const toUnidad = (d: UnidadDto): Unidad => ({
//   entidad: d.entidad ?? '',
//   unidad: d.unidad ?? '',
//   descripcion: d.descrip ?? '',
//   ciudad: d.ciudad ?? '',
//   estadoUni: d.estadoUni ?? undefined,
// });

// const toRequest = (u: Unidad): UnidadDto => ({
//   entidad: u.entidad,
//   unidad: u.unidad,
//   descrip: u.descripcion,
//   ciudad: u.ciudad,
//   ...(u.estadoUni !== undefined ? { estadoUni: u.estadoUni } : {}),
// });

// /** Datos de ejemplo para builds "demo"/"development" cuando no hay backend. */
// const DEMO_UNIDADES: Unidad[] = [
//   { entidad: '1', unidad: '23', descripcion: '23ACTIVOS', ciudad: 'LA PAZ' },
//   { entidad: '1', unidad: '34', descripcion: 'CARRERA DE ING DE SISTEMAS', ciudad: 'POTOSI' },
//   { entidad: '1', unidad: 'fj', descripcion: 'FJ ACTIVOS FIJOS', ciudad: 'POTOSI' },
//   { entidad: '1', unidad: 'siste', descripcion: 'CARRERA ING SISTEMAS', ciudad: 'POTOSI' },
// ];

// /** Al cambiar el código no se pudo borrar el anterior (tiene datos asociados). */
// export class CodigoNoModificableError extends Error {
//   constructor() {
//     super('No se puede cambiar el código de una unidad con datos asociados');
//   }
// }

// /** Estados HTTP que indican "no hay backend disponible". */
// const SIN_BACKEND = [0, 404, 502, 503, 504];

// /**
//  * CRUD de unidades administrativas contra el backend (Swagger):
//  *   GET    /api/unidades                      (paginado)
//  *   POST   /api/unidades
//  *   PUT    /api/unidades/{entidad}/{unidad}
//  *   DELETE /api/unidades/{entidad}/{unidad}
//  *
//  * Solo en builds con DEMO_MODE, si el backend no responde se trabaja con
//  * datos en memoria (se avisa en pantalla con `modoDemo`).
//  */
// @Injectable({ providedIn: 'root' })
// export class UnidadService {
//   private readonly http = inject(HttpClient);
//   private readonly url = `${inject(API_BASE_URL)}/unidades`;
//   private demoStore: Unidad[] = [...DEMO_UNIDADES];

//   /** true cuando la última carga no pudo usar el backend. */
//   readonly modoDemo = signal(false);

//   private urlDe(u: Pick<Unidad, 'entidad' | 'unidad'>): string {
//     return `${this.url}/${encodeURIComponent(u.entidad)}/${encodeURIComponent(u.unidad)}`;
//   }

//   list(): Observable<Unidad[]> {
//     return this.http.get<PageDto>(this.url, { params: { page: 0, size: 500 } }).pipe(
//       map((pagina) => pagina.content.map(toUnidad)),
//       tap(() => this.modoDemo.set(false)),
//       catchError((err: HttpErrorResponse) => {
//         if (DEMO_MODE && SIN_BACKEND.includes(err.status)) {
//           this.modoDemo.set(true);
//           return of([...this.demoStore]);
//         }
//         return throwError(() => err);
//       }),
//     );
//   }

//   create(unidad: Unidad): Observable<Unidad> {
//     if (this.modoDemo()) {
//       if (this.demoStore.some((u) => claveUnidad(u) === claveUnidad(unidad))) {
//         return throwError(() => new HttpErrorResponse({ status: 409 }));
//       }
//       this.demoStore = [...this.demoStore, unidad];
//       return of(unidad);
//     }
//     return this.http.post<UnidadDto>(this.url, toRequest(unidad)).pipe(map(toUnidad));
//   }

//   update(original: Unidad, unidad: Unidad): Observable<Unidad> {
//     const cambiaCodigo = claveUnidad(original) !== claveUnidad(unidad);

//     if (this.modoDemo()) {
//       if (cambiaCodigo && this.demoStore.some((u) => claveUnidad(u) === claveUnidad(unidad))) {
//         return throwError(() => new HttpErrorResponse({ status: 409 }));
//       }
//       this.demoStore = this.demoStore.map((u) =>
//         claveUnidad(u) === claveUnidad(original) ? unidad : u,
//       );
//       return of(unidad);
//     }

//     if (cambiaCodigo) {
//       return this.cambiarCodigo(original, unidad);
//     }
//     return this.http.put<UnidadDto>(this.urlDe(original), toRequest(unidad)).pipe(map(toUnidad));
//   }

//   /**
//    * El backend identifica la unidad por entidad + código (van en la URL), así que
//    * cambiar el código = crear la nueva y borrar la anterior. Si no se puede borrar
//    * la anterior, se deshace (se borra la nueva) y se avisa.
//    */
//   private cambiarCodigo(original: Unidad, nueva: Unidad): Observable<Unidad> {
//     return this.create(nueva).pipe(
//       switchMap((creada) =>
//         this.remove(original).pipe(
//           map(() => creada),
//           catchError(() =>
//             this.remove(creada).pipe(
//               catchError(() => of(undefined)),
//               switchMap(() => throwError(() => new CodigoNoModificableError())),
//             ),
//           ),
//         ),
//       ),
//     );
//   }

//   remove(unidad: Unidad): Observable<void> {
//     if (this.modoDemo()) {
//       this.demoStore = this.demoStore.filter((u) => claveUnidad(u) !== claveUnidad(unidad));
//       return of(undefined);
//     }
//     return this.http.delete<void>(this.urlDe(unidad));
//   }
// }


import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, of, switchMap, catchError, throwError } from 'rxjs';

import { API_BASE_URL } from '@core/config/api.config';
import { Unidad, claveUnidad } from '../models/unidad.model';

interface UnidadDto {
  entidad: string;
  unidad: string;
  descrip: string;
  ciudad?: string | null;
  estadoUni?: number | null;
}

interface PageDto {
  content: UnidadDto[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

const toUnidad = (d: UnidadDto): Unidad => ({
  entidad: d.entidad ?? '',
  unidad: d.unidad ?? '',
  descripcion: d.descrip ?? '',
  ciudad: d.ciudad ?? '',
  estadoUni: d.estadoUni ?? undefined,
});

const toRequest = (u: Unidad): UnidadDto => ({
  entidad: u.entidad,
  unidad: u.unidad,
  descrip: u.descripcion,
  ciudad: u.ciudad,
  ...(u.estadoUni !== undefined ? { estadoUni: u.estadoUni } : {}),
});

export class CodigoNoModificableError extends Error {
  constructor() {
    super('No se puede cambiar el código de una unidad con datos asociados');
  }
}

@Injectable({ providedIn: 'root' })
export class UnidadService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_BASE_URL)}/unidades`;

  // Se conserva por compatibilidad con componentes que puedan consultarlo.
  // El servicio ya no utiliza datos DEMO.
  readonly modoDemo = signal(false);

  private urlDe(u: Pick<Unidad, 'entidad' | 'unidad'>): string {
    return `${this.url}/${encodeURIComponent(u.entidad)}/${encodeURIComponent(u.unidad)}`;
  }

  // CONSULTAR unidades desde PostgreSQL
  list(): Observable<Unidad[]> {
    this.modoDemo.set(false);

    return this.http
      .get<PageDto>(this.url, {
        params: {
          page: 0,
          size: 500
        }
      })
      .pipe(
        map(pagina => (pagina.content ?? []).map(toUnidad))
      );
  }

  // REGISTRAR una unidad en PostgreSQL
  create(unidad: Unidad): Observable<Unidad> {
    this.modoDemo.set(false);

    return this.http
      .post<UnidadDto>(this.url, toRequest(unidad))
      .pipe(map(toUnidad));
  }

  // ACTUALIZAR una unidad en PostgreSQL
  update(original: Unidad, unidad: Unidad): Observable<Unidad> {
    this.modoDemo.set(false);

    const cambiaCodigo =
      claveUnidad(original) !== claveUnidad(unidad);

    if (cambiaCodigo) {
      return this.cambiarCodigo(original, unidad);
    }

    return this.http
      .put<UnidadDto>(
        this.urlDe(original),
        toRequest(unidad)
      )
      .pipe(map(toUnidad));
  }

  // Cambiar código: crear nueva unidad y eliminar la anterior
  private cambiarCodigo(
    original: Unidad,
    nueva: Unidad
  ): Observable<Unidad> {
    return this.create(nueva).pipe(
      switchMap(creada =>
        this.remove(original).pipe(
          map(() => creada),
          catchError(() =>
            this.remove(creada).pipe(
              catchError(() => of(undefined)),
              switchMap(() =>
                throwError(() => new CodigoNoModificableError())
              )
            )
          )
        )
      )
    );
  }

  // ELIMINAR una unidad de PostgreSQL
  remove(unidad: Unidad): Observable<void> {
    this.modoDemo.set(false);

    return this.http.delete<void>(this.urlDe(unidad));
  }
}
