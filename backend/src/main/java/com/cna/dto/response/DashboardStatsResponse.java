package com.cna.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsResponse {
    private long totalPostulantes;
    private long inscripcionesHoy;
    private long inscripcionesMes;
    private long totalProgramas;
    private long inscripcionesPendientes;
    private long inscripcionesConfirmadas;
    private List<Map<String, Object>> inscripcionesPorMes;
    private List<Map<String, Object>> inscripcionesPorPrograma;
}
