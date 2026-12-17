package com.cna.service;

import com.cna.dto.request.InscripcionRequest;
import com.cna.dto.request.InscripcionUpdateRequest;
import com.cna.dto.response.InscripcionResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface InscripcionService {
    InscripcionResponse registrar(InscripcionRequest request);
    InscripcionResponse consultarPorCodigo(String codigo);
    InscripcionResponse consultarPorDniYCodigo(String dni, String codigo);
    Page<InscripcionResponse> listarTodas(Pageable pageable);
    Page<InscripcionResponse> buscar(String q, String programaId, String estado,
                                     LocalDate desde, LocalDate hasta, Pageable pageable);
    InscripcionResponse actualizar(String id, InscripcionUpdateRequest request);
    InscripcionResponse detalle(String id);
    InscripcionResponse actualizarEstado(String id, String estado, String usuarioResponsable);
    InscripcionResponse anular(String id, String usuarioResponsable);
}
