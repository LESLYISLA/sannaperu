package pe.upn.sannaperu.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.upn.sannaperu.entity.Medico;

public interface MedicoRepository extends JpaRepository<Medico, Long> {

}