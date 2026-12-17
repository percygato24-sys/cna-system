package com.cna.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InscripcionResponse {
    private String id;
    private String codigoInscripcion;
    private String postulanteId;
    private String dni;
    private String nombres;
    private String apellidos;
    private String programaId;
    private String nombrePrograma;
    private String convocatoriaId;
    private String nombreConvocatoria;
    private String colegioProcedencia;
    private String celular;
    private String whatsapp;
    private LocalDateTime fechaInscripcion;
    private String estado;
}
