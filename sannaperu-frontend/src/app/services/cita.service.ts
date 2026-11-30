import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cita, CitaRequest } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class CitaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/citas`;

  listar(): Observable<Cita[]> {
    return this.http.get<Cita[]>(this.url);
  }

  agendar(body: CitaRequest): Observable<Cita> {
    return this.http.post<Cita>(this.url, body);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
