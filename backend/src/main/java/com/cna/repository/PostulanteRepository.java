package com.cna.repository;

import com.cna.model.Postulante;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PostulanteRepository extends MongoRepository<Postulante, String> {
    Optional<Postulante> findByDni(String dni);
    boolean existsByDni(String dni);
}
