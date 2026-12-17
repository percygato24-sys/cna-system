package com.cna.repository;

import com.cna.model.Convocatoria;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConvocatoriaRepository extends MongoRepository<Convocatoria, String> {
    List<Convocatoria> findByEstado(String estado);
    Optional<Convocatoria> findByCodigo(String codigo);
    Optional<Convocatoria> findFirstByEstadoOrderByFechaCreacionDesc(String estado);
}
