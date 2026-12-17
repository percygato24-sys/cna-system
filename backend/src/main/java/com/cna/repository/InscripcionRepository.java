package com.cna.repository;

import com.cna.model.Inscripcion;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface InscripcionRepository extends MongoRepository<Inscripcion, String> {
    Optional<Inscripcion> findByCodigoInscripcion(String codigo);
    Optional<Inscripcion> findByPostulanteIdAndProgramaIdAndConvocatoriaId(String postulanteId, String programaId, String convocatoriaId);
    boolean existsByPostulanteIdAndProgramaIdAndConvocatoriaId(String postulanteId, String programaId, String convocatoriaId);
    List<Inscripcion> findByProgramaId(String programaId);
    List<Inscripcion> findByConvocatoriaId(String convocatoriaId);
    List<Inscripcion> findByEstado(String estado);
    long countByEstado(String estado);
    long countByFechaInscripcionBetween(LocalDateTime from, LocalDateTime to);
    Page<Inscripcion> findByProgramaId(String programaId, Pageable pageable);
}
