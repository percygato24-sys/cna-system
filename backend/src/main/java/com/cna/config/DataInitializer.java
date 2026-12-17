package com.cna.config;

import com.cna.model.Convocatoria;
import com.cna.model.ProgramaEstudio;
import com.cna.model.Usuario;
import com.cna.repository.ConvocatoriaRepository;
import com.cna.repository.ProgramaEstudioRepository;
import com.cna.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final ProgramaEstudioRepository programaRepository;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        try {
            initAdmin();
            initProgramas();
            initConvocatoria();
        } catch (Exception e) {
            log.warn("⚠️ DataInitializer falló (MongoDB no disponible aún): {}", e.getMessage());
            log.warn("   El sistema seguirá funcionando. Los datos se crearán en el primer acceso.");
        }
    }

    private void initAdmin() {
        if (!usuarioRepository.existsByUsuario("admin")) {
            Usuario admin = Usuario.builder()
                    .nombre("Administrador CNA")
                    .usuario("admin")
                    .correo("admin@cna.edu.pe")
                    .password(passwordEncoder.encode("Admin2024#"))
                    .rol("SUPER_ADMIN")
                    .estado("ACTIVO")
                    .build();
            usuarioRepository.save(admin);
            log.info("✅ Usuario admin creado: admin / Admin2024#");
        }
    }

    private void initProgramas() {
        if (programaRepository.count() == 0) {
            List<ProgramaEstudio> programas = List.of(
                ProgramaEstudio.builder()
                    .nombre("Computación e Informática")
                    .descripcion("Forma profesionales técnicos en desarrollo de software, redes y sistemas de información. Aprende programación, bases de datos y tecnologías web.")
                    .imagen("https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80")
                    .icono("Monitor")
                    .estado("ACTIVO")
                    .build(),
                ProgramaEstudio.builder()
                    .nombre("Administración de Empresas")
                    .descripcion("Desarrolla habilidades en gestión empresarial, recursos humanos, marketing y finanzas. Prepárate para liderar organizaciones con éxito.")
                    .imagen("https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80")
                    .icono("Briefcase")
                    .estado("ACTIVO")
                    .build(),
                ProgramaEstudio.builder()
                    .nombre("Enfermería Técnica")
                    .descripcion("Formación en atención sanitaria, cuidados de pacientes y procedimientos médicos básicos. Contribuye a la salud de tu comunidad.")
                    .imagen("https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=600&q=80")
                    .icono("Heart")
                    .estado("ACTIVO")
                    .build(),
                ProgramaEstudio.builder()
                    .nombre("Contabilidad")
                    .descripcion("Especialización en registros contables, tributación, auditoría y gestión financiera. Domina las finanzas con precisión y ética profesional.")
                    .imagen("https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&q=80")
                    .icono("Calculator")
                    .estado("ACTIVO")
                    .build(),
                ProgramaEstudio.builder()
                    .nombre("Mecánica Automotriz")
                    .descripcion("Diagnóstico, mantenimiento y reparación de vehículos modernos. Trabaja con tecnología automotriz de última generación.")
                    .imagen("https://images.unsplash.com/photo-1609692814858-f7cd2f0afa4f?w=600&q=80")
                    .icono("Wrench")
                    .estado("ACTIVO")
                    .build()
            );
            programaRepository.saveAll(programas);
            log.info("✅ 5 programas de estudio creados");
        }
    }

    private void initConvocatoria() {
        if (convocatoriaRepository.count() == 0) {
            Convocatoria conv = Convocatoria.builder()
                    .codigo("CNA-2024-I")
                    .nombre("Convocatoria CNA 2024 - I Semestre")
                    .descripcion("Primera convocatoria del Centro de Nivelación Académica para el semestre 2024-I")
                    .fechaInicio(LocalDate.of(2024, 1, 1))
                    .fechaFin(LocalDate.of(2027, 12, 31))
                    .estado("ACTIVA")
                    .build();
            convocatoriaRepository.save(conv);
            log.info("✅ Convocatoria inicial creada");
        }
    }
}
