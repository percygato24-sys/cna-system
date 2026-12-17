package com.cna.service.impl;

import com.cna.model.Auditoria;
import com.cna.repository.AuditoriaRepository;
import com.cna.service.AuditoriaService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuditoriaServiceImpl implements AuditoriaService {

    private final AuditoriaRepository auditoriaRepository;

    @Override
    public void registrar(String usuarioResponsable, String accion, String tipoOperacion,
                          String registroAfectadoId, String detalles) {
        Auditoria audit = Auditoria.builder()
                .usuarioResponsable(usuarioResponsable != null ? usuarioResponsable : "PUBLICO")
                .accion(accion)
                .tipoOperacion(tipoOperacion)
                .registroAfectadoId(registroAfectadoId)
                .detalles(detalles)
                .fecha(LocalDateTime.now())
                .build();
        auditoriaRepository.save(audit);
    }

    @Override
    public List<Auditoria> ultimos(int limite) {
        int safe = Math.min(Math.max(limite, 1), 200);
        return auditoriaRepository.findAll(PageRequest.of(0, safe)).getContent();
    }
}
