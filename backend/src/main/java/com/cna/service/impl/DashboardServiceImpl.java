package com.cna.service.impl;

import com.cna.dto.response.DashboardStatsResponse;
import com.cna.dto.response.InscripcionResponse;
import com.cna.model.Inscripcion;
import com.cna.model.Postulante;
import com.cna.model.ProgramaEstudio;
import com.cna.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.*;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardServiceImpl {

    private final InscripcionRepository inscripcionRepository;
    private final PostulanteRepository postulanteRepository;
    private final ProgramaEstudioRepository programaRepository;
    private final ConvocatoriaRepository convocatoriaRepository;

    public DashboardStatsResponse getStats() {
        LocalDateTime hoyInicio = LocalDate.now().atStartOfDay();
        LocalDateTime hoyFin = hoyInicio.plusDays(1);
        LocalDateTime mesInicio = LocalDate.now().withDayOfMonth(1).atStartOfDay();

        long totalPostulantes = postulanteRepository.count();
        long inscripcionesHoy = inscripcionRepository.countByFechaInscripcionBetween(hoyInicio, hoyFin);
        long inscripcionesMes = inscripcionRepository.countByFechaInscripcionBetween(mesInicio, hoyFin);
        long totalProgramas = programaRepository.count();
        long pendientes = inscripcionRepository.countByEstado("PENDIENTE");
        long confirmadas = inscripcionRepository.countByEstado("CONFIRMADA");

        return DashboardStatsResponse.builder()
                .totalPostulantes(totalPostulantes)
                .inscripcionesHoy(inscripcionesHoy)
                .inscripcionesMes(inscripcionesMes)
                .totalProgramas(totalProgramas)
                .inscripcionesPendientes(pendientes)
                .inscripcionesConfirmadas(confirmadas)
                .inscripcionesPorMes(getInscripcionesPorMes())
                .inscripcionesPorPrograma(getInscripcionesPorPrograma())
                .build();
    }

    public List<Map<String, Object>> getInscripcionesPorMes() {
        List<Map<String, Object>> result = new ArrayList<>();
        List<Inscripcion> todas = inscripcionRepository.findAll();
        Map<String, Long> porMes = new LinkedHashMap<>();
        String[] meses = {"Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"};
        for (String mes : meses) porMes.put(mes, 0L);
        for (Inscripcion ins : todas) {
            if (ins.getFechaInscripcion() != null) {
                String mes = meses[ins.getFechaInscripcion().getMonthValue() - 1];
                porMes.merge(mes, 1L, Long::sum);
            }
        }
        porMes.forEach((mes, count) -> {
            Map<String, Object> entry = new HashMap<>();
            entry.put("mes", mes);
            entry.put("inscripciones", count);
            result.add(entry);
        });
        return result;
    }

    public List<Map<String, Object>> getInscripcionesPorPrograma() {
        List<Map<String, Object>> result = new ArrayList<>();
        List<ProgramaEstudio> programas = programaRepository.findAll();
        for (ProgramaEstudio p : programas) {
            long count = inscripcionRepository.findByProgramaId(p.getId()).size();
            Map<String, Object> entry = new HashMap<>();
            entry.put("programa", p.getNombre());
            entry.put("inscripciones", count);
            result.add(entry);
        }
        return result;
    }
}
