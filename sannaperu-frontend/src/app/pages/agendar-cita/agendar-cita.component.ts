import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Cita, Especialidad, Medico } from '../../models/modelos';
import { EspecialidadService } from '../../services/especialidad.service';
import { MedicoService } from '../../services/medico.service';
import { CitaStore } from '../../stores/cita.store';
import { ApiError } from '../../interceptors/error.interceptor';
import {
  esHorarioDisponible,
  esDiaLaboral,
  filtrarEspecialidadesActivas,
  filtrarMedicosActivos,
  generarHorariosAtencion
} from '../../utils/catalogo-clinica';

interface ResumenCita {
  paciente: string;
  medico: Medico;
  especialidad: string;
  fecha: string;
  hora: string;
}

const validarDiaLaboral: ValidatorFn = control =>
  !control.value || (typeof control.value === 'string' && esDiaLaboral(control.value))
    ? null
    : { diaNoLaboral: true };

@Component({
  selector: 'app-agendar-cita',
  imports: [ReactiveFormsModule],
  templateUrl: './agendar-cita.component.html'
})
export class AgendarCitaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly espService = inject(EspecialidadService);
  private readonly medService = inject(MedicoService);
  private readonly destroyRef = inject(DestroyRef);
  readonly store = inject(CitaStore);

  readonly especialidades = signal<Especialidad[]>([]);
  readonly medicos = signal<Medico[]>([]);
  readonly especialidadSel = signal(0);
  readonly mensaje = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  readonly resumen = signal<ResumenCita | null>(null);
  readonly citaConfirmada = signal<Cita | null>(null);
  readonly medicoSel = signal(0);
  readonly fechaSel = signal('');
  readonly guardando = signal(false);
  readonly hoy = (() => {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;
  })();

  readonly form = this.fb.nonNullable.group({
    paciente: ['', [Validators.required, Validators.pattern(/\S/)]],
    especialidadId: [0, [Validators.min(1)]],
    medicoId: [0, [Validators.min(1)]],
    fecha: ['', [Validators.required, validarDiaLaboral]],
    hora: ['', Validators.required]
  });

  readonly medicosFiltrados = computed(() =>
    this.medicos().filter(m => m.especialidad?.id === this.especialidadSel()));
  readonly turnos = computed(() => {
    const medicoId = this.medicoSel();
    const fecha = this.fechaSel();
    if (!medicoId || !fecha || this.store.cargando() || this.store.error()) { return []; }
    return generarHorariosAtencion(fecha).map(hora => ({
      hora,
      disponible: esHorarioDisponible(this.store.citas(), medicoId, fecha, hora)
    }));
  });

  ngOnInit(): void {
    forkJoin({ esp: this.espService.listar(), med: this.medService.listar() }).subscribe({
      next: ({ esp, med }) => {
        this.especialidades.set(filtrarEspecialidadesActivas(esp));
        this.medicos.set(filtrarMedicosActivos(med));
      },
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
    this.store.cargar();
    this.form.controls.especialidadId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(id => {
        this.especialidadSel.set(Number(id));
        this.form.controls.medicoId.reset(0);
      });
    this.form.controls.medicoId.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(id => {
        this.medicoSel.set(Number(id));
        this.form.controls.hora.reset('');
        this.mensaje.set(null);
      });
    this.form.controls.fecha.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(fecha => {
        this.fechaSel.set(fecha);
        this.form.controls.hora.reset('');
        this.mensaje.set(null);
      });
    this.form.controls.hora.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(hora => {
        this.mensaje.set(hora && !this.horarioDisponible(hora)
          ? { tipo: 'error', texto: 'Horario no disponible' }
          : null);
      });
  }

  revisar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (this.store.error()) {
      this.mensaje.set({ tipo: 'error', texto: this.store.error() ?? 'No se pudo verificar la disponibilidad.' });
      return;
    }

    const v = this.form.getRawValue();
    if (!this.horarioDisponible(v.hora)) {
      this.mensaje.set({ tipo: 'error', texto: 'Horario no disponible' });
      this.store.cargar();
      return;
    }

    const medico = this.medicos().find(item => item.id === v.medicoId);
    const especialidad = this.especialidades().find(item => item.id === v.especialidadId);
    if (!medico || !especialidad) {
      this.mensaje.set({ tipo: 'error', texto: 'Selecciona un médico y una especialidad válidos.' });
      return;
    }

    this.mensaje.set(null);
    this.resumen.set({
      paciente: v.paciente.trim(),
      medico,
      especialidad: especialidad.nombre,
      fecha: v.fecha,
      hora: v.hora
    });
  }

  confirmar(): void {
    const reserva = this.resumen();
    if (!reserva) { return; }
    if (this.guardando()) { return; }
    if (!this.horarioDisponible(reserva.hora)) {
      this.mensaje.set({ tipo: 'error', texto: 'Horario no disponible' });
      this.resumen.set(null);
      this.store.cargar();
      return;
    }

    const medicoId = reserva.medico.id;
    if (medicoId === undefined) {
      this.mensaje.set({ tipo: 'error', texto: 'No se pudo identificar al médico seleccionado.' });
      return;
    }

    this.guardando.set(true);
    this.store.agendar({
      paciente: reserva.paciente,
      fecha: reserva.fecha,
      hora: reserva.hora,
      medico: { id: medicoId }
    }).subscribe({
      next: cita => {
        this.guardando.set(false);
        this.citaConfirmada.set(cita);
        this.resumen.set(null);
        this.mensaje.set(null);
        this.form.reset();
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.mensaje.set({ tipo: 'error', texto: e.message });
      }
    });
  }

  volverAEditar(): void {
    this.resumen.set(null);
  }

  agendarOtraCita(): void {
    this.citaConfirmada.set(null);
    this.form.reset();
    this.mensaje.set(null);
  }

  formatearFecha(fecha: string): string {
    return new Date(`${fecha}T00:00:00`).toLocaleDateString('es-PE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  private horarioDisponible(hora: string): boolean {
    return this.turnos().some(turno => turno.hora === hora && turno.disponible);
  }
}
