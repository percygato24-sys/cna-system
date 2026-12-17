package com.cna.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "inscripciones")
@CompoundIndex(name = "unique_inscripcion", def = "{'postulanteId': 1, 'programaId': 1, 'convocatoriaId': 1}", unique = true)
public class Inscripcion {

    @Id
    private String id;

    @Indexed(unique = true)
    private String codigoInscripcion;

    private String postulanteId;
    private String programaId;
    private String convocatoriaId;
    private String colegioProcedencia;
    private String celular;
    private String whatsapp;

    @CreatedDate
    private LocalDateTime fechaInscripcion;

    @Builder.Default
    private String estado = "PENDIENTE";

    @Builder.Default
    private Boolean activo = true;
}
