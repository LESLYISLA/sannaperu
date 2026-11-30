package pe.upn.sannaperu.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import pe.upn.sannaperu.entity.Cita;

public interface CitaRepository
        extends JpaRepository<Cita, Long> {

}