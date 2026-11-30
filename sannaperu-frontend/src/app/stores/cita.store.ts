import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Cita, CitaRequest } from '../models/modelos';
import { CitaService } from '../services/cita.service';

@Injectable({ providedIn: 'root' })
export class CitaStore {
  private readonly api = inject(CitaService);

  readonly citas = signal<Cita[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly total = computed(() => this.citas().length);

  cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.api.listar().subscribe({
      next: lista => {
        this.citas.set(lista);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 0) {
          this.error.set('No se pudo conectar con el servidor. Verifica que el backend esté activo en el puerto 8080.');
        } else if (err.status === 404) {
          this.error.set('No se encontró la ruta de citas en el servidor (404).');
        } else {
          this.error.set(`Error al cargar las citas (${err.status}).`);
        }
        this.cargando.set(false);
      }
    });
  }

  agendar(body: CitaRequest): Observable<Cita> {
    return this.api.agendar(body).pipe(
      tap(nueva => this.citas.update(lista => [...lista, nueva]))
    );
  }

  eliminar(id: number): Observable<void> {
    return this.api.eliminar(id).pipe(
      tap(() => this.citas.update(lista => lista.filter(c => c.id !== id)))
    );
  }
}