import { Especialidad, Medico } from '../models/modelos';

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
    .filter(medico =>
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

export function formatearId(id?: number): string {
  return String(id ?? 0).padStart(4, '0');
}
