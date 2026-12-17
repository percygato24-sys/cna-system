package com.cna.controller;

import com.cna.dto.request.ProgramaRequest;
import com.cna.model.ProgramaEstudio;
import com.cna.repository.ProgramaEstudioRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/programas")
@RequiredArgsConstructor
public class ProgramaController {

    private final ProgramaEstudioRepository programaRepository;

    @GetMapping("/activos")
    public ResponseEntity<List<ProgramaEstudio>> listarActivos() {
        return ResponseEntity.ok(programaRepository.findByEstado("ACTIVO"));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<List<ProgramaEstudio>> listarTodos() {
        return ResponseEntity.ok(programaRepository.findAll());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ProgramaEstudio> crear(@Valid @RequestBody ProgramaRequest req) {
        ProgramaEstudio p = ProgramaEstudio.builder()
                .nombre(req.getNombre())
                .descripcion(req.getDescripcion())
                .imagen(req.getImagen())
                .icono(req.getIcono())
                .estado(req.getEstado() != null ? req.getEstado() : "ACTIVO")
                .build();
        return ResponseEntity.ok(programaRepository.save(p));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ProgramaEstudio> actualizar(
            @PathVariable String id, @Valid @RequestBody ProgramaRequest req) {
        ProgramaEstudio p = programaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Programa no encontrado"));
        p.setNombre(req.getNombre());
        p.setDescripcion(req.getDescripcion());
        if (req.getImagen() != null) p.setImagen(req.getImagen());
        if (req.getIcono() != null) p.setIcono(req.getIcono());
        if (req.getEstado() != null) p.setEstado(req.getEstado());
        return ResponseEntity.ok(programaRepository.save(p));
    }

    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ProgramaEstudio> cambiarEstado(
            @PathVariable String id, @RequestBody Map<String, String> body) {
        ProgramaEstudio p = programaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Programa no encontrado"));
        p.setEstado(body.get("estado"));
        return ResponseEntity.ok(programaRepository.save(p));
    }
}
