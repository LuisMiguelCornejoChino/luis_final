// export interface Unidad {
//   unidad: string;
//   descripcion: string;
//   ciudad: string;
// }
/** Unidad administrativa. La clave en el backend es entidad + unidad. */
export interface Unidad {
  entidad: string;
  unidad: string;
  descripcion: string;
  ciudad: string;
  estadoUni?: number;
}

/** Identificador único de una unidad (entidad/unidad). */
export const claveUnidad = (u: Pick<Unidad, 'entidad' | 'unidad'>): string =>
  `${u.entidad}/${u.unidad}`;
