import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Especialidad, Medico } from '../../models/modelos';
import { CitaService } from '../../services/cita.service';
import { EspecialidadService } from '../../services/especialidad.service';
import { MedicoService } from '../../services/medico.service';
import { ApiError } from '../../interceptors/error.interceptor';
import {
  filtrarEspecialidadesActivas,
  filtrarMedicosActivos,
  formatearId,
  MAX_ESPECIALIDADES,
  MAX_MEDICOS_POR_ESPECIALIDAD
} from '../../utils/catalogo-clinica';

@Component({
  selector: 'app-admin-panel',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-panel.component.html'
})
export class AdminPanelComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly citaService = inject(CitaService);
  private readonly espService = inject(EspecialidadService);
  private readonly medService = inject(MedicoService);

  readonly especialidades = signal<Especialidad[]>([]);
  readonly medicos = signal<Medico[]>([]);
  readonly totalCitas = signal<number | null>(null);
  readonly busquedaMedico = signal('');
  readonly medicosFiltrados = computed(() => {
    const consulta = this.busquedaMedico().trim().toLocaleLowerCase('es');
    return this.medicos().filter(medico =>
      `${medico.nombre} ${medico.especialidad?.nombre ?? ''}`.toLocaleLowerCase('es').includes(consulta)
    );
  });
  readonly mensaje = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  readonly formatearId = formatearId;
  readonly maxEspecialidades = MAX_ESPECIALIDADES;

  readonly formEsp = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(60), Validators.pattern(/\S/)]]
  });
  readonly formMed = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
    especialidadId: [0, [Validators.min(1)]]
  });

  ngOnInit(): void {
    this.cargar();
    this.citaService.listar().subscribe({
      next: citas => this.totalCitas.set(citas.length),
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }

  actualizarBusquedaMedico(event: Event): void {
    this.busquedaMedico.set((event.target as HTMLInputElement).value);
  }

  private cargar(): void {
    forkJoin({ esp: this.espService.listar(), med: this.medService.listar() }).subscribe({
      next: ({ esp, med }) => {
        this.especialidades.set(filtrarEspecialidadesActivas(esp));
        this.medicos.set(filtrarMedicosActivos(med));
      },
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }

  guardarEspecialidad(): void {
    if (this.formEsp.invalid) { this.formEsp.markAllAsTouched(); return; }
    const nombre = this.formEsp.controls.nombre.value.trim();
    const nombreNormalizado = nombre.toLocaleLowerCase('es');
    if (this.especialidades().some(especialidad =>
      especialidad.nombre.trim().toLocaleLowerCase('es') === nombreNormalizado
    )) {
      this.mensaje.set({ tipo: 'error', texto: 'Esta especialidad ya está registrada.' });
      return;
    }
    if (this.especialidades().length >= MAX_ESPECIALIDADES) {
      this.mensaje.set({ tipo: 'error', texto: 'El catálogo admite un máximo de 6 especialidades.' });
      return;
    }
    this.espService.crear({ nombre }).subscribe({
      next: nueva => {
        this.especialidades.update(l => [...l, nueva]);
        this.formEsp.reset();
        this.mensaje.set({ tipo: 'ok', texto: 'Especialidad registrada correctamente' });
      },
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }

  guardarMedico(): void {
    if (this.formMed.invalid) { this.formMed.markAllAsTouched(); return; }
    const v = this.formMed.getRawValue();
    const esp = this.especialidades().find(e => e.id === v.especialidadId);
    if (!esp) { return; }
    if (this.medicos().filter(medico => medico.especialidad?.id === v.especialidadId).length >= MAX_MEDICOS_POR_ESPECIALIDAD) {
      this.mensaje.set({ tipo: 'error', texto: 'Esta especialidad ya cuenta con un médico.' });
      return;
    }
    this.medService.crear({ nombre: v.nombre.trim(), especialidad: esp }).subscribe({
      next: nuevo => {
        this.medicos.update(l => filtrarMedicosActivos([...l, nuevo]));
        this.formMed.reset();
        this.mensaje.set({ tipo: 'ok', texto: 'Médico registrado correctamente' });
      },
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }
}
