package pe.upn.sannaperu.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.upn.sannaperu.entity.Especialidad;

public interface EspecialidadRepository
        extends JpaRepository<Especialidad, Long> {

    boolean existsByNombreIgnoreCase(String nombre);
}