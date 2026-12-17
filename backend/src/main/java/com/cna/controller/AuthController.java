package com.cna.controller;

import com.cna.dto.request.LoginRequest;
import com.cna.dto.response.AuthResponse;
import com.cna.model.Usuario;
import com.cna.repository.UsuarioRepository;
import com.cna.security.JwtUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authManager;
    private final JwtUtil jwtUtil;
    private final UsuarioRepository usuarioRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            Authentication auth = authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsuario(), request.getPassword()));

            Usuario usuario = usuarioRepository.findByUsuario(request.getUsuario()).orElseThrow();
            String token = jwtUtil.generateToken(usuario.getUsuario(), usuario.getRol());

            return ResponseEntity.ok(AuthResponse.builder()
                    .token(token)
                    .id(usuario.getId())
                    .nombre(usuario.getNombre())
                    .usuario(usuario.getUsuario())
                    .correo(usuario.getCorreo())
                    .rol(usuario.getRol())
                    .build());
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(401).body(Map.of("error", "Credenciales incorrectas"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        if (auth == null) return ResponseEntity.status(401).body(Map.of("error", "No autenticado"));
        Usuario usuario = usuarioRepository.findByUsuario(auth.getName()).orElseThrow();
        return ResponseEntity.ok(AuthResponse.builder()
                .id(usuario.getId())
                .nombre(usuario.getNombre())
                .usuario(usuario.getUsuario())
                .correo(usuario.getCorreo())
                .rol(usuario.getRol())
                .build());
    }
}
