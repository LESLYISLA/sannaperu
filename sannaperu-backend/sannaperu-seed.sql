BEGIN;

-- Medicina General is retained for existing appointments but is hidden from the active catalog.
INSERT INTO especialidad (id, nombre) VALUES
  (10, 'Traumatología'),
  (20, 'Dermatología'),
  (30, 'Pediatría'),
  (40, 'Cardiología'),
  (50, 'Ginecología y Obstetricia'),
  (60, 'Medicina General')
ON CONFLICT (id) DO UPDATE SET nombre = EXCLUDED.nombre;

DELETE FROM especialidad e
WHERE e.id NOT IN (10, 20, 30, 40, 50, 60)
  AND NOT EXISTS (
    SELECT 1 FROM medico m WHERE m.especialidad_id = e.id
  );

CREATE UNIQUE INDEX IF NOT EXISTS uq_especialidad_nombre_normalizado
  ON especialidad (LOWER(BTRIM(nombre)));

INSERT INTO medico (id, nombre, especialidad_id) VALUES
  (10, 'Dr. Ricardo Flores Espinoza', 10),
  (20, 'Dr. Fernando Vargas León', 20),
  (30, 'Dra. Mariana Torres Castillo', 30),
  (40, 'Dr. Javier Quispe Salazar', 40),
  (50, 'Dra. Valeria Chávez Díaz', 50),
  (60, 'Dr. Carlos Mendoza Rojas', 60)
ON CONFLICT (id) DO UPDATE SET
  nombre = EXCLUDED.nombre,
  especialidad_id = EXCLUDED.especialidad_id;

INSERT INTO cita (id, fecha, hora, paciente, medico_id) VALUES
  (10, '2026-12-02', '09:30', 'Paciente de prueba 01', 60),
  (20, '2026-12-03', '11:00', 'Paciente de prueba 02', 60),
  (30, '2026-12-04', '16:15', 'Paciente de prueba 03', 40),
  (40, '2026-12-08', '09:00', 'Paciente de prueba 04', 10),
  (50, '2026-12-09', '10:30', 'Paciente de prueba 05', 20),
  (60, '2026-12-10', '14:15', 'Paciente de prueba 06', 30),
  (70, '2026-12-11', '11:00', 'Paciente de prueba 07', 40),
  (80, '2026-12-14', '08:45', 'Paciente de prueba 08', 50)
ON CONFLICT (id) DO UPDATE SET
  fecha = EXCLUDED.fecha,
  hora = EXCLUDED.hora,
  paciente = EXCLUDED.paciente,
  medico_id = EXCLUDED.medico_id;

SELECT setval(pg_get_serial_sequence('public.especialidad', 'id'),
              (SELECT MAX(id) FROM especialidad));
SELECT setval(pg_get_serial_sequence('public.medico', 'id'),
              (SELECT MAX(id) FROM medico));
SELECT setval(pg_get_serial_sequence('public.cita', 'id'),
              (SELECT MAX(id) FROM cita));

COMMIT;

SELECT LPAD(id::text, 4, '0') AS id, nombre
FROM especialidad
ORDER BY id;

SELECT LPAD(id::text, 4, '0') AS id,
       nombre,
       LPAD(especialidad_id::text, 4, '0') AS especialidad_id
FROM medico
ORDER BY id;

SELECT LPAD(c.id::text, 4, '0') AS id,
       c.fecha,
       c.hora,
       c.paciente,
       m.nombre AS medico,
       e.nombre AS especialidad
FROM cita c
JOIN medico m ON m.id = c.medico_id
JOIN especialidad e ON e.id = m.especialidad_id
ORDER BY id;
