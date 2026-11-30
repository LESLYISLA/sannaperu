// Runtime validation coverage for: active specialties remain unique.
import { describe, expect, it } from 'vitest';
import { Especialidad, Medico } from '../models/modelos';
import { filtrarEspecialidadesActivas, filtrarMedicosActivos } from './catalogo-clinica';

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
});
