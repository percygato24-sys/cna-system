package com.cna.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "programas_estudio")
public class ProgramaEstudio {

    @Id
    private String id;

    private String nombre;
    private String descripcion;
    private String imagen;
    private String icono;

    @Builder.Default
    private String estado = "ACTIVO";

    @CreatedDate
    private LocalDateTime fechaCreacion;
}
