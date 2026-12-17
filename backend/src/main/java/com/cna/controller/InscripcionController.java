package com.cna.controller;

import com.cna.dto.request.InscripcionRequest;
import com.cna.dto.request.InscripcionUpdateRequest;
import com.cna.dto.response.InscripcionResponse;
import com.cna.service.InscripcionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/inscripciones")
@RequiredArgsConstructor
public class InscripcionController {

    private final InscripcionService inscripcionService;

    @PostMapping("/registrar")
    public ResponseEntity<InscripcionResponse> registrar(@Valid @RequestBody InscripcionRequest request) {
        return ResponseEntity.ok(inscripcionService.registrar(request));
    }

    @GetMapping("/consultar/{codigo}")
    public ResponseEntity<InscripcionResponse> consultar(@PathVariable String codigo) {
        return ResponseEntity.ok(inscripcionService.consultarPorCodigo(codigo));
    }

    @GetMapping("/consultar/{dni}/{codigo}")
    public ResponseEntity<InscripcionResponse> consultarPorDni(
            @PathVariable String dni, @PathVariable String codigo) {
        return ResponseEntity.ok(inscripcionService.consultarPorDniYCodigo(dni, codigo));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Page<InscripcionResponse>> listar(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String programaId,
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {

        PageRequest pageable = PageRequest.of(page, Math.min(size, 100),
                Sort.by("fechaInscripcion").descending());
        boolean sinFiltros = (q == null || q.isBlank()) && (programaId == null || programaId.isBlank())
                && (estado == null || estado.isBlank()) && desde == null && hasta == null;
        Page<InscripcionResponse> resultado = sinFiltros
                ? inscripcionService.listarTodas(pageable)
                : inscripcionService.buscar(q, programaId, estado, desde, hasta, pageable);
        return ResponseEntity.ok(resultado);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<InscripcionResponse> actualizar(
            @PathVariable String id, @Valid @RequestBody InscripcionUpdateRequest request) {
        return ResponseEntity.ok(inscripcionService.actualizar(id, request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<InscripcionResponse> detalle(@PathVariable String id) {
        return ResponseEntity.ok(inscripcionService.detalle(id));
    }

    @PutMapping("/{id}/estado")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<InscripcionResponse> actualizarEstado(
            @PathVariable String id, @RequestParam String estado, Authentication auth) {
        return ResponseEntity.ok(inscripcionService.actualizarEstado(id, estado, auth != null ? auth.getName() : null));
    }

    @PutMapping("/{id}/anular")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<InscripcionResponse> anular(@PathVariable String id, Authentication auth) {
        return ResponseEntity.ok(inscripcionService.anular(id, auth != null ? auth.getName() : null));
    }
}
