package com.cna.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Document(collection = "usuarios")
public class Usuario {

    @Id
    private String id;

    private String nombre;

    @Indexed(unique = true)
    private String usuario;

    @Indexed(unique = true)
    private String correo;

    private String password;

    @Builder.Default
    private String rol = "ADMIN";

    @Builder.Default
    private String estado = "ACTIVO";

    @CreatedDate
    private LocalDateTime fechaCreacion;
}
