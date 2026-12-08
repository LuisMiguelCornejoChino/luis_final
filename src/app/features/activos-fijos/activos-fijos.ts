import { Component, computed, HostListener, inject, OnInit, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '@core/auth/auth.service';

export type ModoFormulario = 'lectura' | 'nuevo' | 'modificar' | 'buscar';

export interface GrupoContable {
  codigo: string;
  nombre: string;
  vidaUtilAnios: number;
  porcentajeDepreciacion: number;
  depreciar: boolean;
  actualizar: boolean;
}

export interface AuxiliarContable {
  codigo: string;
  grupoCodigo: string;
  nombre: string;
}

export interface Oficina {
  codigo: string;
  nombre: string;
}

export interface Responsable {
  id: string;
  oficinaCodigo: string;
  nombre: string;
  cargo: string;
}

export interface ActivoFijo {
  id?: number;
  codigo: string;
  codigoAdi: string;
  incDia: string;
  incMes: string;
  incAnio: string;
  indiceUfv: number;
  descripcion: string;
  grupoCodigo: string;
  auxiliarCodigo: string;
  oficinaCodigo: string;
  responsableId: string;
  cargo: string;
  estadoActivo: string;
  observaciones: string;
  idBien: string;
  orgFinanciador: string;
  nroConvenio: string;
  depreciar: boolean;
  actualizar: boolean;
  estadoRegistro: 'ELABORADO' | 'APROBADO';
  costoInicial: number;
  depAcuInicial: number;
}

const MESES_ES = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

@Component({
  selector: 'app-activos-fijos',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './activos-fijos.html',
  styleUrl: './activos-fijos.scss',
})
export class ActivosFijos implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly closed = output<void>();
  protected readonly session = this.auth.session;

  // Estado de la ventana: arranca en 'nuevo' para que todos los inputs/selects funcionen al abrir
  protected readonly modo = signal<ModoFormulario>('nuevo');
  protected readonly activos = signal<ActivoFijo[]>([
    {
      id: 1,
      codigo: '4-04-01-0001',
      codigoAdi: 'INV-2026-01',
      incDia: '15',
      incMes: '03',
      incAnio: '2026',
      indiceUfv: 2.3412,
      descripcion: 'COMPUTADORA DE ESCRITORIO CORE I7 16GB RAM SSD 512GB',
      grupoCodigo: '04',
      auxiliarCodigo: '01',
      oficinaCodigo: '02',
      responsableId: '2',
      cargo: 'ENCARGADO DE LABORATORIO',
      estadoActivo: 'BUENO',
      observaciones: 'EQUIPO ASIGNADO A LABORATORIO DE SISTEMAS',
      idBien: '10045',
      orgFinanciador: '111 - TESORO GENERAL DE LA NACION',
      nroConvenio: 'CONV-01',
      depreciar: true,
      actualizar: true,
      estadoRegistro: 'ELABORADO',
      costoInicial: 6500.0,
      depAcuInicial: 0.0,
    },
  ]);
  protected readonly currentIndex = signal<number>(-1);
  protected readonly estadoRegistro = signal<'ELABORADO' | 'APROBADO'>('ELABORADO');

  // Parámetros de cálculo ("CALCULADOS A:")
  protected readonly calcDia = signal<string>('07');
  protected readonly calcMes = signal<string>('12');
  protected readonly calcAnio = signal<string>('2026');
  protected readonly ufvActual = signal<number>(2.35998);

  protected readonly calcMesNombre = computed(() => {
    const idx = parseInt(this.calcMes(), 10) - 1;
    return MESES_ES[idx] ?? 'DICIEMBRE';
  });

  // Catálogos de referencia
  protected readonly grupos = signal<GrupoContable[]>([
    {
      codigo: '01',
      nombre: 'EDIFICACIONES',
      vidaUtilAnios: 40,
      porcentajeDepreciacion: 2.5,
      depreciar: true,
      actualizar: true,
    },
    {
      codigo: '02',
      nombre: 'MUEBLES Y ENSERES DE OFICINA',
      vidaUtilAnios: 10,
      porcentajeDepreciacion: 10.0,
      depreciar: true,
      actualizar: true,
    },
    {
      codigo: '04',
      nombre: 'EQUIPOS DE COMPUTACION',
      vidaUtilAnios: 4,
      porcentajeDepreciacion: 25.0,
      depreciar: true,
      actualizar: true,
    },
    {
      codigo: '05',
      nombre: 'VEHICULOS AUTOMOTORES',
      vidaUtilAnios: 5,
      porcentajeDepreciacion: 20.0,
      depreciar: true,
      actualizar: true,
    },
  ]);

  protected readonly auxiliares = signal<AuxiliarContable[]>([
    { codigo: '01', grupoCodigo: '04', nombre: 'COMPUTADORA DE ESCRITORIO' },
    { codigo: '02', grupoCodigo: '04', nombre: 'COMPUTADORA PORTATIL (LAPTOP)' },
    { codigo: '03', grupoCodigo: '04', nombre: 'IMPRESORA MULTIFUNCION' },
    { codigo: '01', grupoCodigo: '02', nombre: 'ESCRITORIO DE MADERA' },
    { codigo: '02', grupoCodigo: '02', nombre: 'SILLA GIRATORIA EJECUTIVA' },
    { codigo: '01', grupoCodigo: '01', nombre: 'BLOQUE AULAS Y LABORATORIOS' },
    { codigo: '01', grupoCodigo: '05', nombre: 'CAMIONETA DOBLE CABINA' },
  ]);

  protected readonly oficinas = signal<Oficina[]>([
    { codigo: '01', nombre: 'DIRECCION DE CARRERA' },
    { codigo: '02', nombre: 'LABORATORIO DE COMPUTO' },
    { codigo: '03', nombre: 'SECRETARIA GENERAL' },
  ]);

  protected readonly responsables = signal<Responsable[]>([
    { id: '1', oficinaCodigo: '01', nombre: 'ING. JUAN PEREZ', cargo: 'DIRECTOR DE CARRERA' },
    { id: '2', oficinaCodigo: '02', nombre: 'LIC. MARIA GOMEZ', cargo: 'ENCARGADO DE LABORATORIO' },
    { id: '3', oficinaCodigo: '03', nombre: 'SRA. ANA LOPEZ', cargo: 'SECRETARIA' },
  ]);

  protected readonly estadosActivo = signal<string[]>([
    'BUENO',
    'REGULAR',
    'MALO',
    'EN REPARACION',
    'OBSOLETO',
  ]);

  protected readonly organismosFinanciadores = signal<string[]>([
    '111 - TESORO GENERAL DE LA NACION',
    '210 - RECURSOS PROPIOS',
    '411 - TRANSFERENCIAS TGN',
  ]);

  // Selects filtrados dinámicamente
  protected readonly auxiliaresFiltrados = signal<AuxiliarContable[]>([]);
  protected readonly responsablesFiltrados = signal<Responsable[]>([]);

  // Campos calculados (solo lectura en la parte inferior)
  protected readonly factorActual = signal<number>(1.0);
  protected readonly valorActual = signal<number>(0);
  protected readonly vidaAnios = signal<number>(0);
  protected readonly vidaDias = signal<number>(0);
  protected readonly porcDeprecia = signal<number>(0);
  protected readonly depGestion = signal<number>(0);
  protected readonly depAcumulada = signal<number>(0);
  protected readonly valorNeto = signal<number>(0);

  // Navegación
  protected readonly canPrev = computed(() => this.modo() === 'lectura' && this.currentIndex() > 0);
  protected readonly canNext = computed(
    () =>
      this.modo() === 'lectura' &&
      this.currentIndex() >= 0 &&
      this.currentIndex() < this.activos().length - 1,
  );
  protected readonly hasRecords = computed(
    () => this.activos().length > 0 && this.currentIndex() >= 0,
  );

  // Formulario principal
  protected readonly form = this.fb.nonNullable.group({
    codigo: ['', Validators.required],
    codigoAdi: [''],
    incDia: ['00'],
    incMes: ['00'],
    incAnio: ['0000'],
    indiceUfv: [0],
    descripcion: ['', Validators.required],
    grupoCodigo: ['', Validators.required],
    auxiliarCodigo: ['', Validators.required],
    oficinaCodigo: ['', Validators.required],
    responsableId: ['', Validators.required],
    cargo: [''], // Ahora se autocompleta al elegir Responsable, y también permite edición si lo deseas
    estadoActivo: ['BUENO'],
    observaciones: [''],
    idBien: [''],
    orgFinanciador: [''],
    nroConvenio: [''],
    depreciar: [true],
    actualizar: [true],
    costoInicial: [0, [Validators.required, Validators.min(0)]],
    depAcuInicial: [0, [Validators.min(0)]],
  });

  protected readonly modalOffset = signal<{ x: number; y: number }>({ x: 0, y: 0 });
  protected readonly isDragging = signal<boolean>(false);
  private dragStart = { x: 0, y: 0 };

  protected onStartDrag(event: MouseEvent): void {
    // Solo activar con clic izquierdo (button === 0) y evitar si se hizo clic en el botón cerrar (✕)
    if (event.button !== 0 || (event.target as HTMLElement).closest('.titlebar-close')) {
      return;
    }

    event.preventDefault();
    this.isDragging.set(true);
    this.dragStart = {
      x: event.clientX - this.modalOffset().x,
      y: event.clientY - this.modalOffset().y,
    };
  }

  @HostListener('window:mousemove', ['$event'])
  protected onDragMove(event: MouseEvent): void {
    if (!this.isDragging()) return;

    this.modalOffset.set({
      x: event.clientX - this.dragStart.x,
      y: event.clientY - this.dragStart.y,
    });
  }

  @HostListener('window:mouseup')
  protected onDragEnd(): void {
    if (this.isDragging()) {
      this.isDragging.set(false);
    }
  }

  ngOnInit(): void {
    this.setupFormListeners();
    this.setHoy();
    // Inicia listo para escribir directamente en todos los campos
    this.onNuevo();
  }

  private setupFormListeners(): void {
    // 1. Al cambiar GRUPO -> filtra AUXILIAR, limpia selección anterior y carga vida útil / % depreciación
    this.form.controls.grupoCodigo.valueChanges.subscribe((grupoCod) => {
      const filtrados = this.auxiliares().filter((a) => a.grupoCodigo === grupoCod);
      this.auxiliaresFiltrados.set(filtrados);
      this.form.controls.auxiliarCodigo.setValue('', { emitEvent: false });

      const grupo = this.grupos().find((g) => g.codigo === grupoCod);
      if (grupo) {
        this.vidaAnios.set(grupo.vidaUtilAnios);
        this.porcDeprecia.set(grupo.porcentajeDepreciacion);
        this.form.patchValue(
          { depreciar: grupo.depreciar, actualizar: grupo.actualizar },
          { emitEvent: false },
        );
      } else {
        this.vidaAnios.set(0);
        this.porcDeprecia.set(0);
      }
      this.recalcularValores();
    });

    // 2. Al cambiar AUXILIAR -> sugiere automáticamente la descripción si está vacía
    this.form.controls.auxiliarCodigo.valueChanges.subscribe((auxCod) => {
      const grupoCod = this.form.controls.grupoCodigo.value;
      const aux = this.auxiliares().find((a) => a.grupoCodigo === grupoCod && a.codigo === auxCod);
      if (aux && !this.form.controls.descripcion.value.trim()) {
        this.form.controls.descripcion.setValue(aux.nombre, { emitEvent: false });
      }
    });

    // 3. Al cambiar OFICINA -> filtra RESPONSABLE y limpia cargo
    this.form.controls.oficinaCodigo.valueChanges.subscribe((oficinaCod) => {
      const filtrados = this.responsables().filter((r) => r.oficinaCodigo === oficinaCod);
      this.responsablesFiltrados.set(filtrados);
      this.form.controls.responsableId.setValue('', { emitEvent: false });
      this.form.controls.cargo.setValue('', { emitEvent: false });
    });

    // 4. Al cambiar RESPONSABLE -> autocompleta CARGO
    this.form.controls.responsableId.valueChanges.subscribe((respId) => {
      const resp = this.responsables().find((r) => r.id === respId);
      this.form.controls.cargo.setValue(resp ? resp.cargo : '', { emitEvent: false });
    });

    // 5. Recalcular montos cuando cambia cualquier valor
    this.form.valueChanges.subscribe(() => {
      this.recalcularValores();
    });
  }

  private actualizarEstadoCampos(): void {
    const editable = this.modo() === 'nuevo' || this.modo() === 'modificar';
    if (editable) {
      this.form.enable({ emitEvent: false });
    } else if (this.modo() === 'buscar') {
      this.form.disable({ emitEvent: false });
      this.form.controls.codigo.enable({ emitEvent: false });
      this.form.controls.descripcion.enable({ emitEvent: false });
    } else {
      this.form.disable({ emitEvent: false });
    }
  }

  // --- CÁLCULOS DE ACTUALIZACIÓN UFV Y DEPRECIACIÓN (DS 24051 / vSIAF) ---
  protected recalcularValores(): void {
    const raw = this.form.getRawValue();
    const costoInicial = Number(raw.costoInicial) || 0;
    const depAcuInicial = Number(raw.depAcuInicial) || 0;
    const indiceUfv = Number(raw.indiceUfv) || 0;
    const ufvHoy = this.ufvActual();

    const factor = raw.actualizar && indiceUfv > 0 ? ufvHoy / indiceUfv : 1.0;
    this.factorActual.set(Number(factor.toFixed(6)));

    const valorAct = costoInicial * factor;
    this.valorActual.set(Number(valorAct.toFixed(2)));

    const dias = this.calcularDiasTranscurridos(raw.incDia, raw.incMes, raw.incAnio);
    this.vidaDias.set(dias);

    const porcentaje = this.porcDeprecia();
    const depGest =
      raw.depreciar && porcentaje > 0 && dias > 0
        ? (valorAct * (porcentaje / 100) * dias) / 365
        : 0;
    this.depGestion.set(Number(depGest.toFixed(2)));

    const depAcuAct = depAcuInicial * factor + depGest;
    this.depAcumulada.set(Number(depAcuAct.toFixed(2)));

    let neto = valorAct - depAcuAct;
    if (valorAct > 0 && neto < 1) {
      neto = 1;
    }
    this.valorNeto.set(Number(Math.max(0, neto).toFixed(2)));
  }

  private calcularDiasTranscurridos(diaStr: string, mesStr: string, anioStr: string): number {
    const d1 = parseInt(diaStr, 10);
    const m1 = parseInt(mesStr, 10);
    const y1 = parseInt(anioStr, 10);
    if (!d1 || !m1 || !y1 || y1 < 1900) return 0;

    const fechaInc = new Date(y1, m1 - 1, d1);
    const fechaCalc = new Date(
      parseInt(this.calcAnio(), 10),
      parseInt(this.calcMes(), 10) - 1,
      parseInt(this.calcDia(), 10),
    );

    const diffMs = fechaCalc.getTime() - fechaInc.getTime();
    if (diffMs < 0) return 0;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  }

  // --- ACCIONES DE BOTONES LATERALES ---
  protected onNuevo(): void {
    this.modo.set('nuevo');
    this.estadoRegistro.set('ELABORADO');
    this.auxiliaresFiltrados.set([]);
    this.responsablesFiltrados.set([]);
    this.vidaAnios.set(0);
    this.porcDeprecia.set(0);

    this.form.reset(
      {
        codigo: '',
        codigoAdi: '',
        incDia: this.calcDia(),
        incMes: this.calcMes(),
        incAnio: this.calcAnio(),
        indiceUfv: this.ufvActual(),
        descripcion: '',
        grupoCodigo: '',
        auxiliarCodigo: '',
        oficinaCodigo: '',
        responsableId: '',
        cargo: '',
        estadoActivo: 'BUENO',
        observaciones: '',
        idBien: '',
        orgFinanciador: '',
        nroConvenio: '',
        depreciar: true,
        actualizar: true,
        costoInicial: 0,
        depAcuInicial: 0,
      },
      { emitEvent: false },
    );
    this.actualizarEstadoCampos();
    this.recalcularValores();
  }

  protected onModificar(): void {
    if (!this.hasRecords() || this.estadoRegistro() === 'APROBADO') return;
    this.modo.set('modificar');
    this.actualizarEstadoCampos();
  }

  protected onDuplicar(): void {
    if (!this.hasRecords()) return;
    const actual = this.activos()[this.currentIndex()];
    this.modo.set('nuevo');
    this.estadoRegistro.set('ELABORADO');
    this.form.patchValue(
      {
        ...actual,
        codigo: '',
      },
      { emitEvent: false },
    );
    this.actualizarEstadoCampos();
    this.recalcularValores();
  }

  protected onTransferir(): void {
    if (!this.hasRecords() || this.estadoRegistro() !== 'APROBADO') return;
    this.modo.set('modificar');
    this.form.disable({ emitEvent: false });
    this.form.controls.oficinaCodigo.enable({ emitEvent: false });
    this.form.controls.responsableId.enable({ emitEvent: false });
    this.form.controls.observaciones.enable({ emitEvent: false });
  }

  protected onBuscar(): void {
    if (this.modo() === 'buscar') {
      const criterioCod = this.form.controls.codigo.value.trim().toLowerCase();
      const criterioDesc = this.form.controls.descripcion.value.trim().toLowerCase();
      const idx = this.activos().findIndex(
        (a) =>
          (criterioCod && a.codigo.toLowerCase().includes(criterioCod)) ||
          (criterioDesc && a.descripcion.toLowerCase().includes(criterioDesc)),
      );
      if (idx >= 0) {
        this.cargarRegistro(idx);
      } else if (this.activos().length > 0) {
        this.cargarRegistro(0);
      }
      this.modo.set('lectura');
      this.actualizarEstadoCampos();
      return;
    }
    this.modo.set('buscar');
    this.form.reset({}, { emitEvent: false });
    this.actualizarEstadoCampos();
  }

  protected onEliminar(): void {
    if (!this.hasRecords() || this.estadoRegistro() === 'APROBADO') return;
    const lista = [...this.activos()];
    lista.splice(this.currentIndex(), 1);
    this.activos.set(lista);

    if (lista.length === 0) {
      this.currentIndex.set(-1);
      this.onNuevo();
    } else {
      const nuevoIdx = Math.min(this.currentIndex(), lista.length - 1);
      this.cargarRegistro(nuevoIdx);
    }
  }

  protected onGuardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const registro: ActivoFijo = {
      ...raw,
      estadoRegistro: this.estadoRegistro(),
    };

    const lista = [...this.activos()];
    if (this.modo() === 'nuevo') {
      lista.push(registro);
      this.activos.set(lista);
      this.cargarRegistro(lista.length - 1);
    } else if (this.modo() === 'modificar' && this.currentIndex() >= 0) {
      registro.id = lista[this.currentIndex()].id;
      lista[this.currentIndex()] = registro;
      this.activos.set(lista);
      this.cargarRegistro(this.currentIndex());
    }

    this.modo.set('lectura');
    this.actualizarEstadoCampos();
  }

  protected onCancel(): void {
    this.modo.set('lectura');
    if (this.currentIndex() >= 0) {
      this.cargarRegistro(this.currentIndex());
    } else if (this.activos().length > 0) {
      this.cargarRegistro(0);
    } else {
      this.form.reset({}, { emitEvent: false });
    }
    this.actualizarEstadoCampos();
  }

  protected onAprobar(): void {
    if (!this.hasRecords() || this.estadoRegistro() === 'APROBADO') return;
    const lista = [...this.activos()];
    lista[this.currentIndex()] = {
      ...lista[this.currentIndex()],
      estadoRegistro: 'APROBADO',
    };
    this.activos.set(lista);
    this.estadoRegistro.set('APROBADO');
  }

  // --- BOTÓN "HOY" Y FECHA DE CÁLCULO ---
  protected setHoy(): void {
    const hoy = new Date();
    this.calcDia.set(String(hoy.getDate()).padStart(2, '0'));
    this.calcMes.set(String(hoy.getMonth() + 1).padStart(2, '0'));
    this.calcAnio.set(String(hoy.getFullYear()));
    this.recalcularValores();
  }

  protected onCalcFechaChange(campo: 'dia' | 'mes' | 'anio', valor: string): void {
    if (campo === 'dia') this.calcDia.set(valor);
    if (campo === 'mes') this.calcMes.set(valor);
    if (campo === 'anio') this.calcAnio.set(valor);
    this.recalcularValores();
  }

  // --- NAVEGACIÓN DE REGISTROS ---
  protected irPrimero(): void {
    if (this.canPrev()) this.cargarRegistro(0);
  }

  protected irAnterior(): void {
    if (this.canPrev()) this.cargarRegistro(this.currentIndex() - 1);
  }

  protected irSiguiente(): void {
    if (this.canNext()) this.cargarRegistro(this.currentIndex() + 1);
  }

  protected irUltimo(): void {
    if (this.canNext()) this.cargarRegistro(this.activos().length - 1);
  }

  private cargarRegistro(index: number): void {
    const item = this.activos()[index];
    if (!item) return;

    this.currentIndex.set(index);
    this.estadoRegistro.set(item.estadoRegistro);

    this.auxiliaresFiltrados.set(
      this.auxiliares().filter((a) => a.grupoCodigo === item.grupoCodigo),
    );
    this.responsablesFiltrados.set(
      this.responsables().filter((r) => r.oficinaCodigo === item.oficinaCodigo),
    );

    const grupo = this.grupos().find((g) => g.codigo === item.grupoCodigo);
    this.vidaAnios.set(grupo?.vidaUtilAnios ?? 0);
    this.porcDeprecia.set(grupo?.porcentajeDepreciacion ?? 0);

    this.form.patchValue(item, { emitEvent: false });
    this.recalcularValores();
  }

  protected onSalir(): void {
    this.closed.emit();
  }
}
