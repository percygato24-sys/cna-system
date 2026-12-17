package com.cna.dto.request;

import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class InscripcionUpdateRequest {

    private String nombres;
    private String apellidos;

    @Pattern(regexp = "\\d{8}", message = "El DNI debe tener exactamente 8 dígitos")
    private String dni;

    private String colegioProcedencia;

    @Pattern(regexp = "\\d{9}", message = "El celular debe tener 9 dígitos")
    private String celular;

    private String whatsapp;

    private String programaId;
}
