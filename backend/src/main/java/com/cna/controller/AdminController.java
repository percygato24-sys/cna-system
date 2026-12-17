package com.cna.controller;

import com.cna.dto.request.UsuarioRequest;
import com.cna.dto.response.DashboardStatsResponse;
import com.cna.model.Usuario;
import com.cna.repository.UsuarioRepository;
import com.cna.service.AuditoriaService;
import com.cna.service.impl.DashboardServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
public class AdminController {

    private final DashboardServiceImpl dashboardService;
    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditoriaService auditoriaService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboard() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/usuarios")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<List<Usuario>> listarUsuarios() {
        return ResponseEntity.ok(usuarioRepository.findAll());
    }

    @PostMapping("/usuarios")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> crearUsuario(@Valid @RequestBody UsuarioRequest req, Authentication auth) {
        if (usuarioRepository.existsByUsuario(req.getUsuario())) {
            return ResponseEntity.badRequest().body(Map.of("error", "El nombre de usuario ya existe"));
        }
        if (usuarioRepository.existsByCorreo(req.getCorreo())) {
            return ResponseEntity.badRequest().body(Map.of("error", "El correo ya está registrado"));
        }
        Usuario u = Usuario.builder()
                .nombre(req.getNombre())
                .usuario(req.getUsuario())
                .correo(req.getCorreo())
                .password(passwordEncoder.encode(req.getPassword()))
                .rol(req.getRol() != null ? req.getRol() : "ADMIN")
                .estado(req.getEstado() != null ? req.getEstado() : "ACTIVO")
                .build();
        Usuario guardado = usuarioRepository.save(u);
        auditoriaService.registrar(auth != null ? auth.getName() : "SISTEMA",
                "Creación de usuario " + guardado.getUsuario(), "CREATE", guardado.getId(),
                "Rol " + guardado.getRol());
        return ResponseEntity.ok(guardado);
    }

    @PutMapping("/usuarios/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<?> actualizarUsuario(@PathVariable String id, @RequestBody UsuarioRequest req, Authentication auth) {
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        u.setNombre(req.getNombre());
        if (req.getCorreo() != null) u.setCorreo(req.getCorreo());
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            u.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        if (req.getRol() != null) u.setRol(req.getRol());
        if (req.getEstado() != null) u.setEstado(req.getEstado());
        Usuario guardado = usuarioRepository.save(u);
        auditoriaService.registrar(auth != null ? auth.getName() : "SISTEMA",
                "Actualización de usuario " + guardado.getUsuario(), "UPDATE", id, null);
        return ResponseEntity.ok(guardado);
    }

    @PatchMapping("/usuarios/{id}/estado")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<Usuario> cambiarEstadoUsuario(
            @PathVariable String id, @RequestBody Map<String, String> body, Authentication auth) {
        Usuario u = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));
        u.setEstado(body.get("estado"));
        Usuario guardado = usuarioRepository.save(u);
        auditoriaService.registrar(auth != null ? auth.getName() : "SISTEMA",
                "Cambio de estado de usuario a " + body.get("estado"), "UPDATE", id,
                "Usuario " + guardado.getUsuario());
        return ResponseEntity.ok(guardado);
    }
}
