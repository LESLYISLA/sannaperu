import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Especialidad } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class EspecialidadService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/especialidades`;

  listar(): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(this.url);
  }

  crear(body: Especialidad): Observable<Especialidad> {
    return this.http.post<Especialidad>(this.url, body);
  }
}
