package com.cna.service.impl;

import com.cna.dto.request.InscripcionRequest;
import com.cna.dto.request.InscripcionUpdateRequest;
import com.cna.dto.response.InscripcionResponse;
import com.cna.exception.BusinessException;
import com.cna.model.Convocatoria;
import com.cna.model.Inscripcion;
import com.cna.model.Postulante;
import com.cna.model.ProgramaEstudio;
import com.cna.repository.ConvocatoriaRepository;
import com.cna.repository.InscripcionRepository;
import com.cna.repository.PostulanteRepository;
import com.cna.repository.ProgramaEstudioRepository;
import com.cna.service.AuditoriaService;
import com.cna.service.InscripcionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class InscripcionServiceImpl implements InscripcionService {

    private final InscripcionRepository inscripcionRepository;
    private final PostulanteRepository postulanteRepository;
    private final ProgramaEstudioRepository programaRepository;
    private final ConvocatoriaRepository convocatoriaRepository;
    private final MongoTemplate mongoTemplate;
    private final AuditoriaService auditoriaService;

    @Override
    public InscripcionResponse registrar(InscripcionRequest request) {
        // Validar programa
        ProgramaEstudio programa = programaRepository.findById(request.getProgramaId())
                .orElseThrow(() -> new BusinessException("Programa de estudios no encontrado"));

        if (!"ACTIVO".equals(programa.getEstado())) {
            throw new BusinessException("El programa seleccionado no está disponible");
        }

        // Obtener convocatoria activa si no se especificó
        String convocatoriaId = request.getConvocatoriaId();
        Convocatoria convocatoria;
        if (convocatoriaId == null || convocatoriaId.isBlank()) {
            convocatoria = convocatoriaRepository.findFirstByEstadoOrderByFechaCreacionDesc("ACTIVA")
                    .orElseThrow(() -> new BusinessException("No hay convocatorias activas en este momento"));
            convocatoriaId = convocatoria.getId();
        } else {
            convocatoria = convocatoriaRepository.findById(convocatoriaId)
                    .orElseThrow(() -> new BusinessException("Convocatoria no encontrada"));
        }

        // Validar periodo de convocatoria
        LocalDate hoy = LocalDate.now();
        if (hoy.isBefore(convocatoria.getFechaInicio()) || hoy.isAfter(convocatoria.getFechaFin())) {
            throw new BusinessException("La convocatoria no está vigente en este momento");
        }

        // Registrar o recuperar postulante
        Postulante postulante = postulanteRepository.findByDni(request.getDni())
                .orElseGet(() -> postulanteRepository.save(
                        Postulante.builder()
                                .dni(request.getDni())
                                .nombres(request.getNombres())
                                .apellidos(request.getApellidos())
                                .build()
                ));

        // Verificar duplicidad
        if (inscripcionRepository.existsByPostulanteIdAndProgramaIdAndConvocatoriaId(
                postulante.getId(), programa.getId(), convocatoriaId)) {
            throw new BusinessException("Ya existe una inscripción para este postulante en este programa y convocatoria",
                    HttpStatus.CONFLICT);
        }

        // Generar código único
        String codigo = generarCodigo();

        Inscripcion inscripcion = Inscripcion.builder()
                .codigoInscripcion(codigo)
                .postulanteId(postulante.getId())
                .programaId(programa.getId())
                .convocatoriaId(convocatoriaId)
                .colegioProcedencia(request.getColegioProcedencia())
                .celular(request.getCelular())
                .whatsapp(request.getWhatsapp())
                .build();

        inscripcion = inscripcionRepository.save(inscripcion);
        auditoriaService.registrar("PUBLICO", "Registro de inscripción " + codigo,
                "CREATE", inscripcion.getId(),
                "DNI " + request.getDni() + " - programa " + programa.getNombre());
        return buildResponse(inscripcion, postulante, programa, convocatoria);
    }

    @Override
    public InscripcionResponse consultarPorCodigo(String codigo) {
        Inscripcion ins = inscripcionRepository.findByCodigoInscripcion(codigo)
                .orElseThrow(() -> new BusinessException("Inscripción no encontrada", HttpStatus.NOT_FOUND));
        return enrichResponse(ins);
    }

    @Override
    public InscripcionResponse consultarPorDniYCodigo(String dni, String codigo) {
        Inscripcion ins = inscripcionRepository.findByCodigoInscripcion(codigo)
                .orElseThrow(() -> new BusinessException("Inscripción no encontrada", HttpStatus.NOT_FOUND));
        Postulante postulante = postulanteRepository.findById(ins.getPostulanteId())
                .orElseThrow(() -> new BusinessException("Postulante no encontrado", HttpStatus.NOT_FOUND));
        if (!postulante.getDni().equals(dni)) {
            throw new BusinessException("DNI no corresponde a esta inscripción", HttpStatus.FORBIDDEN);
        }
        return enrichResponse(ins);
    }

    @Override
    public Page<InscripcionResponse> listarTodas(Pageable pageable) {
        return inscripcionRepository.findAll(pageable).map(this::enrichResponse);
    }

    @Override
    public Page<InscripcionResponse> buscar(String q, String programaId, String estado,
                                            LocalDate desde, LocalDate hasta, Pageable pageable) {
        Criteria criteria = new Criteria();

        if (programaId != null && !programaId.isBlank()) {
            criteria.and("programaId").is(programaId);
        }
        if (estado != null && !estado.isBlank()) {
            criteria.and("estado").is(estado);
        }
        if (desde != null || hasta != null) {
            LocalDateTime inicio = desde != null ? desde.atStartOfDay() : LocalDateTime.MIN;
            LocalDateTime fin = hasta != null ? hasta.plusDays(1).atStartOfDay() : LocalDateTime.MAX;
            criteria.and("fechaInscripcion").gte(inicio).lt(fin);
        }
        if (q != null && !q.isBlank()) {
            String regex = Pattern.quote(q.trim());
            Criteria porDni = Criteria.where("dni").regex(regex, "i");
            Criteria porNombres = Criteria.where("nombres").regex(regex, "i");
            Criteria porApellidos = Criteria.where("apellidos").regex(regex, "i");
            List<String> ids = mongoTemplate.find(
                    new Query(new Criteria().orOperator(porDni, porNombres, porApellidos)),
                    Postulante.class)
                    .stream().map(Postulante::getId).toList();
            if (ids.isEmpty()) {
                return new PageImpl<>(List.of(), pageable, 0);
            }
            criteria.and("postulanteId").in(ids);
        }

        Query query = new Query(criteria).with(pageable);
        List<Inscripcion> contenido = mongoTemplate.find(query, Inscripcion.class);
        long total = mongoTemplate.count(Query.of(query).limit(-1).skip(-1), Inscripcion.class);
        return new PageImpl<>(contenido, pageable, total).map(this::enrichResponse);
    }

    @Override
    public InscripcionResponse actualizar(String id, InscripcionUpdateRequest request) {
        Inscripcion ins = inscripcionRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Inscripción no encontrada", HttpStatus.NOT_FOUND));

        if (request.getProgramaId() != null && !request.getProgramaId().isBlank()) {
            programaRepository.findById(request.getProgramaId())
                    .orElseThrow(() -> new BusinessException("Programa no encontrado"));
            ins.setProgramaId(request.getProgramaId());
        }
        if (request.getColegioProcedencia() != null) ins.setColegioProcedencia(request.getColegioProcedencia());
        if (request.getCelular() != null) ins.setCelular(request.getCelular());
        if (request.getWhatsapp() != null) ins.setWhatsapp(request.getWhatsapp());

        Postulante postulante = postulanteRepository.findById(ins.getPostulanteId())
                .orElseThrow(() -> new BusinessException("Postulante no encontrado", HttpStatus.NOT_FOUND));
        if (request.getNombres() != null) postulante.setNombres(request.getNombres());
        if (request.getApellidos() != null) postulante.setApellidos(request.getApellidos());
        postulanteRepository.save(postulante);

        return enrichResponse(inscripcionRepository.save(ins));
    }

    @Override
    public InscripcionResponse detalle(String id) {
        Inscripcion ins = inscripcionRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Inscripción no encontrada", HttpStatus.NOT_FOUND));
        return enrichResponse(ins);
    }

    @Override
    public InscripcionResponse actualizarEstado(String id, String estado, String usuarioResponsable) {
        Inscripcion ins = inscripcionRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Inscripción no encontrada", HttpStatus.NOT_FOUND));
        ins.setEstado(estado);
        Inscripcion guardada = inscripcionRepository.save(ins);
        auditoriaService.registrar(usuarioResponsable, "Cambio de estado a " + estado,
                "UPDATE", id, "Código " + ins.getCodigoInscripcion());
        return enrichResponse(guardada);
    }

    @Override
    public InscripcionResponse anular(String id, String usuarioResponsable) {
        Inscripcion ins = inscripcionRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Inscripción no encontrada", HttpStatus.NOT_FOUND));
        ins.setEstado("ANULADA");
        ins.setActivo(false);
        Inscripcion guardada = inscripcionRepository.save(ins);
        auditoriaService.registrar(usuarioResponsable, "Anulación de inscripción",
                "DELETE", id, "Código " + ins.getCodigoInscripcion());
        return enrichResponse(guardada);
    }

    private InscripcionResponse enrichResponse(Inscripcion ins) {
        Postulante postulante = postulanteRepository.findById(ins.getPostulanteId()).orElse(new Postulante());
        ProgramaEstudio programa = programaRepository.findById(ins.getProgramaId()).orElse(new ProgramaEstudio());
        Convocatoria convocatoria = convocatoriaRepository.findById(ins.getConvocatoriaId()).orElse(new Convocatoria());
        return buildResponse(ins, postulante, programa, convocatoria);
    }

    private InscripcionResponse buildResponse(Inscripcion ins, Postulante p, ProgramaEstudio prog, Convocatoria conv) {
        return InscripcionResponse.builder()
                .id(ins.getId())
                .codigoInscripcion(ins.getCodigoInscripcion())
                .postulanteId(p.getId())
                .dni(p.getDni())
                .nombres(p.getNombres())
                .apellidos(p.getApellidos())
                .programaId(prog.getId())
                .nombrePrograma(prog.getNombre())
                .convocatoriaId(conv.getId())
                .nombreConvocatoria(conv.getNombre())
                .colegioProcedencia(ins.getColegioProcedencia())
                .celular(ins.getCelular())
                .whatsapp(ins.getWhatsapp())
                .fechaInscripcion(ins.getFechaInscripcion())
                .estado(ins.getEstado())
                .build();
    }

    private String generarCodigo() {
        String anio = String.valueOf(LocalDateTime.now().getYear());
        String codigo;
        do {
            codigo = "CNA-" + anio + "-" + String.format("%06d", new Random().nextInt(999999));
        } while (inscripcionRepository.findByCodigoInscripcion(codigo).isPresent());
        return codigo;
    }
}
