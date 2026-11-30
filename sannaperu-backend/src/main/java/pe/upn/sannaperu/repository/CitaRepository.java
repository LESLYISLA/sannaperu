package pe.upn.sannaperu.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.upn.sannaperu.entity.Cita;

public interface CitaRepository
        extends JpaRepository<Cita, Long> {

    List<Cita> findByMedico_IdAndFecha(Long medicoId, String fecha);
}