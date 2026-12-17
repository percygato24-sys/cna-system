package com.cna.repository;

import com.cna.model.ProgramaEstudio;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProgramaEstudioRepository extends MongoRepository<ProgramaEstudio, String> {
    List<ProgramaEstudio> findByEstado(String estado);
}
