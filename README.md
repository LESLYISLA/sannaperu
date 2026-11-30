[README (1).md](https://github.com/user-attachments/files/35647756/README.1.md)
# SANNA Perú — Sistema web de agendamiento de citas médicas

Prototipo académico del curso Soluciones Web y Aplicaciones Distribuidas (UPN). No es una plataforma oficial de SANNA ni de Pacífico Salud y usa solo datos de prueba.

## Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | Angular 19 |
| Backend | Spring Boot 4 (Java 17 o superior), Spring Data JPA |
| Base de datos | PostgreSQL 16 |

## Estructura

```text
sannaperu-backend/    API REST (controller, service, repository, entity)
sannaperu-frontend/   Aplicación Angular (pages, services, stores, interceptors)
render.yaml           Configuración de despliegue de demostración
```

## Requisitos

- JDK 17 o superior
- PostgreSQL 16 y pgAdmin
- Node.js 22
- VS Code con *Extension Pack for Java* (o Maven instalado)

## 1. Base de datos

En pgAdmin, crear una base de datos vacía llamada `sannaperu`.

## 2. Backend

Definir la contraseña de PostgreSQL como variable de entorno (no se guarda en el repositorio). En PowerShell:

```powershell
setx SPRING_DATASOURCE_PASSWORD "TU_CLAVE"
```

Cerrar y volver a abrir VS Code. Abrir la carpeta `sannaperu-backend` y ejecutar `SannaperuApplication.java` con **Run**. Con Maven instalado también se puede usar `mvn spring-boot:run`.

La API queda en `http://localhost:8080/api`. Las tablas se crean al iniciar.

### Datos de ejemplo (opcional)

Después del primer arranque, ejecutar `sannaperu-backend/sannaperu-seed.sql` en el *Query Tool* de pgAdmin. Usarlo solo en una base de prueba: sobrescribe los registros que tengan los mismos ID.

## 3. Frontend

```bash
cd sannaperu-frontend
npm install
npm start
```

Abrir `http://localhost:4200`. El backend debe estar encendido.

| Ruta | Pantalla |
|---|---|
| `/agendar` | Agendar una cita |
| `/mis-citas` | Consultar y cancelar citas |
| `/admin` | Administrar especialidades y médicos |

## Endpoints

| Método | Ruta | Función |
|---|---|---|
| GET, POST | `/api/especialidades` | Listar y registrar especialidades |
| GET, POST | `/api/medicos` | Listar y registrar médicos |
| GET, POST | `/api/citas` | Listar y registrar citas |
| DELETE | `/api/citas/{id}` | Cancelar una cita |

Ejemplo para registrar una cita:

```json
{
  "paciente": "Paciente Demo",
  "fecha": "2026-12-07",
  "hora": "09:00",
  "medico": { "id": 40 }
}
```

El `id` del médico debe existir en la base de datos (`GET /api/medicos`).

## Reglas de una cita

- Paciente, fecha, hora y médico son obligatorios.
- Atención de lunes a viernes, en turnos de 30 minutos entre 08:00 y 17:00.
- Un médico no puede tener dos citas que se crucen.

| Código | Caso |
|---|---|
| 400 | Datos incompletos o fuera del horario de atención |
| 404 | El médico no existe |
| 409 | Horario ocupado o especialidad repetida |

## Limitaciones

- No hay inicio de sesión ni control de roles.
- No se puede reprogramar una cita.
- El frontend muestra un catálogo fijo de seis especialidades, con un médico cada una.
