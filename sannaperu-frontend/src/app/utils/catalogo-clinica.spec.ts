// Runtime validation coverage for: active specialties remain unique.
import { describe, expect, it } from 'vitest';
import { Especialidad, Medico } from '../models/modelos';
import {
  esDiaLaboral,
  esHorarioDisponible,
  filtrarEspecialidadesActivas,
  filtrarMedicosActivos,
  generarHorariosAtencion,
  generarHorariosDisponibles
} from './catalogo-clinica';

describe('active clinic catalog', () => {
  it('shows Medicina General once and filters duplicate specialty names', () => {
    const specialties: Especialidad[] = [
      { id: 10, nombre: 'Medicina General' },
      { id: 20, nombre: 'Pediatría' },
      { id: 21, nombre: 'Pediatría ' },
      { id: 30, nombre: 'Oftalmología' }
    ];

    expect(filtrarEspecialidadesActivas(specialties).map(specialty => specialty.id)).toEqual([10, 20]);
  });

  it('keeps only one doctor when duplicate specialty records exist', () => {
    const doctors: Medico[] = [
      { id: 10, nombre: 'Dr. Carlos Mendoza Rojas', especialidad: { id: 60, nombre: 'Medicina General' } },
      { id: 11, nombre: 'Dra. Lucía Paredes Huamán', especialidad: { id: 61, nombre: 'Medicina General' } }
    ];

    expect(filtrarMedicosActivos(doctors).map(doctor => doctor.id)).toEqual([10]);
  });

  it('ignores legacy doctor records without a specialty', () => {
    const doctors: Medico[] = [
      { id: 1, nombre: 'Traumatología', especialidad: null },
      { id: 10, nombre: 'Dr. Ricardo Flores Espinoza', especialidad: { id: 10, nombre: 'Traumatología' } }
    ];

    expect(filtrarMedicosActivos(doctors).map(doctor => doctor.id)).toEqual([10]);
  });

  it('only offers weekday slots and removes occupied or overlapping times for the selected doctor', () => {
    const citas = [
      {
        id: 1,
        paciente: 'Paciente',
        fecha: '2026-12-02',
        hora: '08:45',
        medico: { id: 10, nombre: 'Dr. Ricardo', especialidad: { id: 10, nombre: 'Traumatología' } }
      },
      {
        id: 2,
        paciente: 'Paciente',
        fecha: '2026-12-02',
        hora: '10:00',
        medico: { id: 20, nombre: 'Dr. Fernando', especialidad: { id: 20, nombre: 'Dermatología' } }
      }
    ];

    const slots = generarHorariosDisponibles(citas, 10, '2026-12-02');

    expect(slots).not.toContain('08:30');
    expect(slots).not.toContain('09:00');
    expect(slots).toContain('09:30');
    expect(slots).toContain('10:00');
    expect(slots).toHaveLength(16);
    expect(esDiaLaboral('2026-12-05')).toBe(false);
    expect(generarHorariosDisponibles(citas, 10, '2026-12-05')).toEqual([]);
  });

  it('keeps occupied slots visible while identifying them as unavailable', () => {
    const citas = [
      {
        id: 1,
        paciente: 'Paciente',
        fecha: '2026-12-09',
        hora: '09:00',
        medico: { id: 10, nombre: 'Dra. Ana', especialidad: { id: 30, nombre: 'Cardiología' } }
      }
    ];

    expect(generarHorariosAtencion('2026-12-09')).toContain('09:00');
    expect(esHorarioDisponible(citas, 10, '2026-12-09', '09:00')).toBe(false);
    expect(esHorarioDisponible(citas, 10, '2026-12-09', '09:30')).toBe(true);
    expect(esHorarioDisponible(citas, 20, '2026-12-09', '09:00')).toBe(true);
  });
});
