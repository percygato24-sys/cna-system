package com.cna.controller;

import com.cna.dto.response.DashboardStatsResponse;
import com.cna.dto.response.InscripcionResponse;
import com.cna.service.AuditoriaService;
import com.cna.service.InscripcionService;
import com.cna.service.impl.DashboardServiceImpl;
import com.itextpdf.text.BaseColor;
import com.itextpdf.text.Document;
import com.itextpdf.text.Element;
import com.itextpdf.text.Font;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.Phrase;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.PageRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reportes")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
public class ReporteController {

    private final InscripcionService inscripcionService;
    private final DashboardServiceImpl dashboardService;
    private final AuditoriaService auditoriaService;

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    @GetMapping("/estadisticas")
    public ResponseEntity<DashboardStatsResponse> estadisticas() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/postulantes")
    public ResponseEntity<List<InscripcionResponse>> postulantes(
            @RequestParam(required = false) String programaId,
            @RequestParam(required = false) String estado,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return ResponseEntity.ok(listar(programaId, estado, desde, hasta));
    }

    @GetMapping("/por-programa")
    public ResponseEntity<List<Map<String, Object>>> porPrograma() {
        return ResponseEntity.ok(dashboardService.getInscripcionesPorPrograma());
    }

    @GetMapping("/por-fecha")
    public ResponseEntity<List<InscripcionResponse>> porFecha(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return ResponseEntity.ok(listar(null, null, desde, hasta));
    }

    @GetMapping("/auditoria")
    public ResponseEntity<?> auditoria(@RequestParam(defaultValue = "50") int limite) {
        return ResponseEntity.ok(auditoriaService.ultimos(limite));
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(
            @RequestParam(required = false) String programaId,
            @RequestParam(required = false) String estado) throws Exception {

        List<InscripcionResponse> datos = listar(programaId, estado, null, null);

        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Sheet sheet = workbook.createSheet("Postulantes");

            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            String[] headers = {"Código", "DNI", "Nombres", "Apellidos", "Programa",
                    "Colegio", "Celular", "Fecha", "Estado"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            int fila = 1;
            for (InscripcionResponse r : datos) {
                Row row = sheet.createRow(fila++);
                row.createCell(0).setCellValue(r.getCodigoInscripcion());
                row.createCell(1).setCellValue(r.getDni());
                row.createCell(2).setCellValue(r.getNombres());
                row.createCell(3).setCellValue(r.getApellidos());
                row.createCell(4).setCellValue(r.getNombrePrograma());
                row.createCell(5).setCellValue(r.getColegioProcedencia());
                row.createCell(6).setCellValue(r.getCelular());
                row.createCell(7).setCellValue(r.getFechaInscripcion() != null
                        ? r.getFechaInscripcion().format(FMT) : "");
                row.createCell(8).setCellValue(r.getEstado());
            }
            for (int i = 0; i < headers.length; i++) sheet.autoSizeColumn(i);

            workbook.write(out);
            return ResponseEntity.ok()
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=postulantes_cna.xlsx")
                    .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                    .body(out.toByteArray());
        }
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(
            @RequestParam(required = false) String programaId,
            @RequestParam(required = false) String estado) throws Exception {

        List<InscripcionResponse> datos = listar(programaId, estado, null, null);

        Document document = new Document();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PdfWriter.getInstance(document, out);
        document.open();

        Font titleFont = new Font(Font.FontFamily.HELVETICA, 16, Font.BOLD, BaseColor.WHITE);
        Paragraph title = new Paragraph("Reporte de Postulantes CNA", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(new Paragraph(" "));
        document.add(new Paragraph("Generado: " + LocalDateTime.now().format(FMT)));
        document.add(new Paragraph("Total de registros: " + datos.size()));
        document.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(7);
        table.setWidthPercentage(100);
        String[] cols = {"Código", "DNI", "Postulante", "Programa", "Celular", "Fecha", "Estado"};
        for (String col : cols) {
            PdfPCell cell = new PdfPCell(new Phrase(col));
            cell.setBackgroundColor(BaseColor.DARK_GRAY);
            cell.setPhrase(new Phrase(col, new Font(Font.FontFamily.HELVETICA, 9, Font.BOLD, BaseColor.WHITE)));
            table.addCell(cell);
        }
        for (InscripcionResponse r : datos) {
            table.addCell(r.getCodigoInscripcion());
            table.addCell(r.getDni());
            table.addCell(r.getNombres() + " " + r.getApellidos());
            table.addCell(r.getNombrePrograma());
            table.addCell(r.getCelular());
            table.addCell(r.getFechaInscripcion() != null ? r.getFechaInscripcion().format(FMT) : "");
            table.addCell(r.getEstado());
        }
        document.add(table);
        document.close();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=postulantes_cna.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(out.toByteArray());
    }

    private List<InscripcionResponse> listar(String programaId, String estado, LocalDate desde, LocalDate hasta) {
        return inscripcionService.buscar(null, programaId, estado, desde, hasta,
                PageRequest.of(0, 5000)).getContent();
    }
}
