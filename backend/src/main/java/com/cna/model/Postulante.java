package com.cna.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "postulantes")
public class Postulante {

    @Id
    private String id;

    @Indexed(unique = true)
    private String dni;

    private String nombres;
    private String apellidos;

    @CreatedDate
    private LocalDateTime fechaRegistro;

    @Builder.Default
    private String estado = "ACTIVO";
}
