package com.cna.repository;

import com.cna.model.Auditoria;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditoriaRepository extends MongoRepository<Auditoria, String> {
    List<Auditoria> findByUsuarioResponsableOrderByFechaDesc(String usuario);
    List<Auditoria> findTop20ByOrderByFechaDesc();
    List<Auditoria> findTop50ByOrderByFechaDesc();
}
