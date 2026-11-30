package pe.upn.sannaperu.service;
import jakarta.transaction.Transactional;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import pe.upn.sannaperu.entity.Cita;
import pe.upn.sannaperu.repository.CitaRepository;
import pe.upn.sannaperu.repository.MedicoRepository;

@Service
@RequiredArgsConstructor
public class CitaService {

    private static final LocalTime INICIO_ATENCION = LocalTime.of(8, 0);
    private static final LocalTime FIN_ATENCION = LocalTime.of(17, 0);
    private static final int DURACION_CITA_MINUTOS = 30;

    private final CitaRepository repository;
    private final MedicoRepository medicoRepository;

    public List<Cita> listar() {
        return repository.findAll();
    }

    @Transactional
    public Cita guardar(Cita cita) {
        if (cita == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Los datos de la cita son obligatorios.");
        }
        if (cita.getId() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No envíes un identificador al registrar una cita.");
        }
        if (cita.getPaciente() == null || cita.getPaciente().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre del paciente es obligatorio.");
        }
        if (cita.getFecha() == null || cita.getFecha().isBlank()
                || cita.getHora() == null || cita.getHora().isBlank()
                || cita.getMedico() == null || cita.getMedico().getId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Completa fecha, hora y médico.");
        }

        LocalDate fecha;
        LocalTime hora;
        try {
            fecha = LocalDate.parse(cita.getFecha());
            hora = LocalTime.parse(cita.getHora());
        } catch (DateTimeParseException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La fecha o la hora no tienen un formato válido.");
        }

        DayOfWeek dia = fecha.getDayOfWeek();
        if (dia == DayOfWeek.SATURDAY || dia == DayOfWeek.SUNDAY) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La atención es de lunes a viernes.");
        }
        if (hora.isBefore(INICIO_ATENCION)
                || hora.isAfter(FIN_ATENCION.minusMinutes(DURACION_CITA_MINUTOS))
                || hora.getMinute() % DURACION_CITA_MINUTOS != 0
                || hora.getSecond() != 0 || hora.getNano() != 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Elige un turno de 30 minutos entre 08:00 y 17:00.");
        }

        cita.setPaciente(cita.getPaciente().trim());
        cita.setFecha(fecha.toString());
        cita.setHora(String.format("%02d:%02d", hora.getHour(), hora.getMinute()));

        Long medicoId = cita.getMedico().getId();
        cita.setMedico(medicoRepository.findByIdForUpdate(medicoId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontró el médico seleccionado.")));

        boolean horarioOcupado = repository.findByMedico_IdAndFecha(medicoId, cita.getFecha())
                .stream()
                .map(otraCita -> LocalTime.parse(otraCita.getHora()))
                .anyMatch(horaOcupada ->
                        hora.isBefore(horaOcupada.plusMinutes(DURACION_CITA_MINUTOS))
                                && horaOcupada.isBefore(hora.plusMinutes(DURACION_CITA_MINUTOS)));
        if (horarioOcupado) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese horario ya está reservado para este médico.");
        }

        return repository.save(cita);
    }

    public void eliminar(Long id) {
        repository.deleteById(id);
    }
}