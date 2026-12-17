package com.cna.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "auditoria")
public class Auditoria {

    @Id
    private String id;

    private String usuarioResponsable;
    private String accion;
    private String tipoOperacion;
    private String registroAfectadoId;
    private String detalles;
    private LocalDateTime fecha;
}
