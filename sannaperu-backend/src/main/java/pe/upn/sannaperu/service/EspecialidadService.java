package pe.upn.sannaperu.service;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import pe.upn.sannaperu.entity.Especialidad;
import pe.upn.sannaperu.repository.EspecialidadRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EspecialidadService {

    private final EspecialidadRepository repository;

    public List<Especialidad> listar() {
        return repository.findAll();
    }

    public Especialidad guardar(Especialidad especialidad) {
        String nombre = especialidad.getNombre().trim();
        if (repository.existsByNombreIgnoreCase(nombre)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Esta especialidad ya está registrada.");
        }
        especialidad.setNombre(nombre);
        return repository.save(especialidad);
    }
}