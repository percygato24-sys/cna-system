package com.cna.controller;

import com.cna.dto.request.ConvocatoriaRequest;
import com.cna.model.Convocatoria;
import com.cna.repository.ConvocatoriaRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/convocatorias")
@RequiredArgsConstructor
public class ConvocatoriaController {

    private final ConvocatoriaRepository convocatoriaRepository;

    @GetMapping("/activa")
    public ResponseEntity<?> getActiva() {
        return convocatoriaRepository.findFirstByEstadoOrderByFechaCreacionDesc("ACTIVA")
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<Convocatoria>> listarTodas() {
        return ResponseEntity.ok(convocatoriaRepository.findAll());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Convocatoria> crear(@Valid @RequestBody ConvocatoriaRequest req) {
        Convocatoria c = Convocatoria.builder()
                .codigo(req.getCodigo())
                .nombre(req.getNombre())
                .descripcion(req.getDescripcion())
                .fechaInicio(req.getFechaInicio())
                .fechaFin(req.getFechaFin())
                .estado(req.getEstado() != null ? req.getEstado() : "ACTIVA")
                .programaIds(req.getProgramaIds())
                .build();
        return ResponseEntity.ok(convocatoriaRepository.save(c));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Convocatoria> actualizar(
            @PathVariable String id, @Valid @RequestBody ConvocatoriaRequest req) {
        Convocatoria c = convocatoriaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));
        c.setCodigo(req.getCodigo());
        c.setNombre(req.getNombre());
        c.setDescripcion(req.getDescripcion());
        c.setFechaInicio(req.getFechaInicio());
        c.setFechaFin(req.getFechaFin());
        if (req.getEstado() != null) c.setEstado(req.getEstado());
        if (req.getProgramaIds() != null) c.setProgramaIds(req.getProgramaIds());
        return ResponseEntity.ok(convocatoriaRepository.save(c));
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Convocatoria> cambiarEstado(
            @PathVariable String id, @RequestBody Map<String, String> body) {
        Convocatoria c = convocatoriaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Convocatoria no encontrada"));
        c.setEstado(body.get("estado"));
        return ResponseEntity.ok(convocatoriaRepository.save(c));
    }
}
