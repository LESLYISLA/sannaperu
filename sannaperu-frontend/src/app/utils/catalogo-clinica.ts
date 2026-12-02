import { Cita, Especialidad, Medico } from '../models/modelos';

const ESPECIALIDADES_ACTIVAS = new Set([
  'Traumatología',
  'Dermatología',
  'Pediatría',
  'Cardiología',
  'Ginecología y Obstetricia',
  'Medicina General'
].map(normalizarNombre));

export const MAX_ESPECIALIDADES = 6;
export const MAX_MEDICOS_POR_ESPECIALIDAD = 1;
const INICIO_ATENCION_MINUTOS = 8 * 60;
const FIN_ATENCION_MINUTOS = 17 * 60;
const DURACION_CITA_MINUTOS = 30;

function normalizarNombre(nombre: string): string {
  return nombre.trim().toLocaleLowerCase('es');
}

export function filtrarEspecialidadesActivas(especialidades: Especialidad[]): Especialidad[] {
  const nombresIncluidos = new Set<string>();

  return especialidades.filter(especialidad => {
    const nombre = normalizarNombre(especialidad.nombre);
    if (!ESPECIALIDADES_ACTIVAS.has(nombre) || nombresIncluidos.has(nombre)) { return false; }

    nombresIncluidos.add(nombre);
    return true;
  });
}

export function filtrarMedicosActivos(medicos: Medico[]): Medico[] {
  const ordenados = medicos
    .filter((medico): medico is Medico & { especialidad: Especialidad } =>
      medico.especialidad !== null &&
      ESPECIALIDADES_ACTIVAS.has(normalizarNombre(medico.especialidad.nombre)) &&
      medico.especialidad.id !== undefined
    )
    .sort((a, b) => (a.id ?? Number.MAX_SAFE_INTEGER) - (b.id ?? Number.MAX_SAFE_INTEGER));
  const cantidadPorEspecialidad = new Map<string, number>();

  return ordenados.filter(medico => {
    const nombreEspecialidad = normalizarNombre(medico.especialidad.nombre);

    const cantidad = cantidadPorEspecialidad.get(nombreEspecialidad) ?? 0;
    if (cantidad >= MAX_MEDICOS_POR_ESPECIALIDAD) { return false; }

    cantidadPorEspecialidad.set(nombreEspecialidad, cantidad + 1);
    return true;
  });
}

export function esDiaLaboral(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) { return false; }
  const [anio, mes, dia] = fecha.split('-').map(Number);
  const diaSemana = new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay();
  return diaSemana >= 1 && diaSemana <= 5;
}

export function generarHorariosAtencion(fecha: string): string[] {
  if (!esDiaLaboral(fecha)) { return []; }

  const horarios: string[] = [];

  for (let minutos = INICIO_ATENCION_MINUTOS; minutos + DURACION_CITA_MINUTOS <= FIN_ATENCION_MINUTOS; minutos += DURACION_CITA_MINUTOS) {
    horarios.push(`${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`);
  }

  return horarios;
}

export function esHorarioDisponible(citas: Cita[], medicoId: number, fecha: string, hora: string): boolean {
  const minutos = minutosDesdeMedianoche(hora);
  if (!esDiaLaboral(fecha)
      || !Number.isFinite(minutos)
      || minutos < INICIO_ATENCION_MINUTOS
      || minutos + DURACION_CITA_MINUTOS > FIN_ATENCION_MINUTOS
      || (minutos - INICIO_ATENCION_MINUTOS) % DURACION_CITA_MINUTOS !== 0) {
    return false;
  }

  const horasOcupadas = citas
    .filter(cita => cita.medico?.id === medicoId && cita.fecha === fecha)
    .map(cita => minutosDesdeMedianoche(cita.hora));

  return !horasOcupadas.some(horaOcupada =>
    Number.isFinite(horaOcupada) &&
    minutos < horaOcupada + DURACION_CITA_MINUTOS &&
    horaOcupada < minutos + DURACION_CITA_MINUTOS
  );
}

export function generarHorariosDisponibles(citas: Cita[], medicoId: number, fecha: string): string[] {
  return generarHorariosAtencion(fecha)
    .filter(hora => esHorarioDisponible(citas, medicoId, fecha, hora));
}

function minutosDesdeMedianoche(hora: string): number {
  const [horas, minutos] = hora.slice(0, 5).split(':').map(Number);
  return horas * 60 + minutos;
}

export function formatearId(id?: number): string {
  return String(id ?? 0).padStart(4, '0');
}
