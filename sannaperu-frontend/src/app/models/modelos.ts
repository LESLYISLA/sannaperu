export interface Especialidad {
  id?: number;
  nombre: string;
}

export interface Medico {
  id?: number;
  nombre: string;
  especialidad: Especialidad | null;
}

export interface Cita {
  id: number;
  paciente: string;
  fecha: string;
  hora: string;
  medico: Medico;
}

export interface CitaRequest {
  paciente: string;
  fecha: string;
  hora: string;
  medico: { id: number };
}
