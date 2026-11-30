# 🏥 Sanna Perú Backend

Backend desarrollado para el proyecto académico **Sanna Perú** del curso **Soluciones Web y Aplicaciones Distribuidas** de la Universidad Privada del Norte (UPN).

## 📌 Descripción

Sanna Perú es un sistema de gestión de citas médicas que permite administrar:

- Especialidades médicas
- Médicos
- Citas médicas

La aplicación fue desarrollada utilizando Spring Boot, PostgreSQL y Spring Data JPA, siguiendo una arquitectura por capas basada en Controller, Service, Repository y Entity.

---

## 🚀 Tecnologías Utilizadas

- Java 17 o superior
- Spring Boot
- Spring Data JPA
- Maven
- PostgreSQL 16
- Lombok
- Postman
- GitHub

---

## 📂 Arquitectura

```text
Controller
    ↓
Service
    ↓
Repository
    ↓
PostgreSQL
```

---

## 📁 Estructura del Proyecto

```text
src/main/java/pe/upn/sannaperu

├── controller
│   ├── CitaController.java
│   ├── EspecialidadController.java
│   └── MedicoController.java
│
├── entity
│   ├── Cita.java
│   ├── Especialidad.java
│   └── Medico.java
│
├── repository
│   ├── CitaRepository.java
│   ├── EspecialidadRepository.java
│   └── MedicoRepository.java
│
├── service
│   ├── CitaService.java
│   ├── EspecialidadService.java
│   └── MedicoService.java
│
└── SannaperuApplication.java
```

---

## 🗄️ Modelo de Datos

```text
Especialidad (1)
        │
        │
        ▼
Medico (N)

Medico (1)
        │
        │
        ▼
Cita (N)
```

### Especialidad

| Campo | Tipo |
|---------|---------|
| id | Long |
| nombre | String |

### Medico

| Campo | Tipo |
|---------|---------|
| id | Long |
| nombre | String |
| especialidad_id | FK |

### Cita

| Campo | Tipo |
|---------|---------|
| id | Long |
| paciente | String |
| fecha | String |
| hora | String |
| medico_id | FK |

---

## ⚙️ Configuración de Base de Datos

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/sannaperu
spring.datasource.username=postgres
spring.datasource.password=123456

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

server.port=8080
```

---

## 🌐 Endpoints REST

### Especialidades

#### Obtener especialidades

```http
GET /api/especialidades
```

#### Registrar especialidad

```http
POST /api/especialidades
```

Body:

```json
{
  "nombre": "Cardiología"
}
```

---

### Médicos

#### Obtener médicos

```http
GET /api/medicos
```

#### Registrar médico

```http
POST /api/medicos
```

Body:

```json
{
  "nombre": "Dr. Juan Perez",
  "especialidad": {
    "id": 1
  }
}
```

---

### Citas

#### Obtener citas

```http
GET /api/citas
```

#### Registrar cita

```http
POST /api/citas
```

Body:

```json
{
  "paciente": "Luis García",
  "fecha": "2026-12-01",
  "hora": "09:00",
  "medico": {
    "id": 1
  }
}
```

#### Eliminar cita

```http
DELETE /api/citas/{id}
```

---

## ✅ Validaciones Implementadas

Al registrar una cita se valida que:

- El paciente tenga nombre y se recorten espacios al inicio y al final.
- Se envíen una fecha, una hora y un médico existente, sin incluir un ID de cita.
- La fecha sea de lunes a viernes y el horario esté entre las 08:00 y las 17:00.
- El turno comience cada 30 minutos y no se superponga con otra cita del mismo médico.

La API responde `409 Conflict` si el turno ya está ocupado y serializa las reservas por médico para evitar que dos solicitudes simultáneas ocupen el mismo horario.

---

## 🧪 Pruebas

Las pruebas fueron realizadas utilizando Postman para verificar:

- Registro de especialidades.
- Registro de médicos.
- Registro de citas.
- Consulta de información.
- Eliminación de citas.
- Validaciones de negocio.

---

## 📸 Evidencias

### Estructura del Proyecto

_Agregar captura del proyecto en VS Code._

### Base de Datos PostgreSQL

_Agregar captura de las tablas y relaciones._

### Pruebas en Postman

_Agregar capturas de GET, POST y DELETE._

---

## 🔗 Repositorio

```text
https://github.com/Dzhonx/sannaperu-backend
```

---

## ▶️ Cómo ejecutarlo en Visual Studio Code

1. Crear en pgAdmin una base de datos vacía llamada `sannaperu`.
2. Abrir esta carpeta en VS Code (JDK 17+ y Maven instalados; extensión *Extension Pack for Java*).
3. Configurar `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME` y `SPRING_DATASOURCE_PASSWORD` como variables de entorno para tu PostgreSQL local.
4. En la terminal: `mvn spring-boot:run`
5. Comprobar: http://localhost:8080/api/especialidades devuelve `[]`.

## 🚀 Despliegue de demostración en Render

El archivo `render.yaml` de la raíz del repositorio define la web, la API y una base de datos PostgreSQL. En Render, crea un Blueprint nuevo, conecta este repositorio y revisa los planes y cargos antes de confirmar. El despliegue no ejecuta `sannaperu-seed.sql`: la base de datos comienza vacía.

Esta configuración es solo para demostración. La API no tiene autenticación y permite consultar y modificar citas; usa exclusivamente datos ficticios. No cargues información real de pacientes. Render asignará las credenciales de la base de datos mediante variables de entorno, no desde el repositorio. Los servicios gratuitos pueden suspenderse por inactividad y la base de datos PostgreSQL gratuita caduca a los 30 días; elige un plan con persistencia si necesitas conservarla.
