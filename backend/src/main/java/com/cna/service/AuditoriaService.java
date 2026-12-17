package com.cna.service;

import com.cna.model.Auditoria;

import java.util.List;

public interface AuditoriaService {

    void registrar(String usuarioResponsable, String accion, String tipoOperacion,
                   String registroAfectadoId, String detalles);

    List<Auditoria> ultimos(int limite);
}
