package com.cna.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ProgramaRequest {
    @NotBlank(message = "El nombre es requerido")
    private String nombre;

    @NotBlank(message = "La descripción es requerida")
    private String descripcion;

    private String imagen;
    private String icono;
    private String estado;
}
