package com.cna.controller;

import com.cna.dto.response.ReniecResponse;
import com.cna.exception.ReniecException;
import com.cna.integration.ReniecService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reniec")
@RequiredArgsConstructor
public class ReniecController {

    private final ReniecService reniecService;

    @GetMapping("/consultar/{dni}")
    public ResponseEntity<?> consultarDni(@PathVariable String dni) {
        if (!dni.matches("\\d{8}")) {
            return ResponseEntity.badRequest().body(Map.of("error", "El DNI debe tener exactamente 8 dígitos"));
        }
        try {
            ReniecResponse response = reniecService.consultarPorDni(dni);
            return ResponseEntity.ok(response);
        } catch (ReniecException e) {
            return ResponseEntity.status(503).body(Map.of("error", e.getMessage()));
        }
    }
}
