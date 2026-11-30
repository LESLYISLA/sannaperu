📁 Estructura del Proyecto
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


🗄️ Modelo de Datos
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


