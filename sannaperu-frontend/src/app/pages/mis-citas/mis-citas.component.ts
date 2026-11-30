import { Component, OnInit, inject, signal } from '@angular/core';
import { CitaStore } from '../../stores/cita.store';
import { ApiError } from '../../interceptors/error.interceptor';

@Component({
  selector: 'app-mis-citas',
  templateUrl: './mis-citas.component.html'
})
export class MisCitasComponent implements OnInit {
  readonly store = inject(CitaStore);
  readonly errorAccion = signal<string | null>(null);

  ngOnInit(): void { this.store.cargar(); }

  cancelar(id: number): void {
    if (!confirm('¿Desea cancelar esta cita?')) { return; }
    this.errorAccion.set(null);
    this.store.eliminar(id).subscribe({
      error: (e: ApiError) => this.errorAccion.set(e.message)
    });
  }
}
