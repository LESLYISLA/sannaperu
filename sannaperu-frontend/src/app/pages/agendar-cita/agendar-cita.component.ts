import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Especialidad, Medico } from '../../models/modelos';
import { EspecialidadService } from '../../services/especialidad.service';
import { MedicoService } from '../../services/medico.service';
import { CitaStore } from '../../stores/cita.store';
import { ApiError } from '../../interceptors/error.interceptor';
import { filtrarEspecialidadesActivas, filtrarMedicosActivos } from '../../utils/catalogo-clinica';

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
  readonly hoy = new Date().toISOString().substring(0, 10);

  readonly form = this.fb.nonNullable.group({
    paciente: ['', [Validators.required, Validators.pattern(/\S/)]],
    especialidadId: [0, [Validators.min(1)]],
    medicoId: [0, [Validators.min(1)]],
    fecha: ['', Validators.required],
    hora: ['', Validators.required]
  });

  readonly medicosFiltrados = computed(() =>
    this.medicos().filter(m => m.especialidad?.id === this.especialidadSel()));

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
  }

  guardar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const ocupada = this.store.citas().some(c =>
      c.medico?.id === v.medicoId && c.fecha === v.fecha && c.hora === v.hora);
    if (ocupada) {
      this.mensaje.set({ tipo: 'error', texto: 'Horario no disponible' });
      return;
    }
    this.store.agendar({
      paciente: v.paciente.trim(), fecha: v.fecha, hora: v.hora, medico: { id: v.medicoId }
    }).subscribe({
      next: () => {
        this.mensaje.set({ tipo: 'ok', texto: 'Cita registrada correctamente' });
        this.form.reset();
      },
      error: (e: ApiError) => this.mensaje.set({ tipo: 'error', texto: e.message })
    });
  }
}
