package com.cna.integration;

import com.cna.dto.response.ReniecResponse;
import com.cna.exception.ReniecException;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.Duration;
import java.util.Map;

/**
 * Adaptador para apiperu.dev — contrato oficial (docs.apiperu.dev):
 *   POST {RENIEC_API_URL}  body {"dni":"12345678"}
 *   Authorization: Bearer <token>
 *
 * Configuración:
 *   RENIEC_PROVIDER=apiperu
 *   RENIEC_API_URL=https://api.apiperu.dev/dni
 *   RENIEC_API_TOKEN=<token del panel Api Tokens>
 *
 * Nota: si el correo de la cuenta no está verificado, la API responde 401
 * "Token inválido o no enviado" aunque el token sea correcto.
 */
@Service
@Slf4j
@ConditionalOnProperty(name = "reniec.provider", havingValue = "apiperu")
public class ApiperuDevReniecAdapter implements ReniecService {

    private final WebClient webClient;
    private final boolean tokenConfigured;

    public ApiperuDevReniecAdapter(
            @Value("${reniec.api.url:https://dniruc.apiperu.dev/api/dni}") String apiUrl,
            @Value("${reniec.api.token:}") String apiToken) {
        this.tokenConfigured = apiToken != null && !apiToken.isBlank()
                && !apiToken.startsWith("apis-token-placeholder");
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader("Authorization", "Bearer " + apiToken)
                .build();
    }

    @Override
    public ReniecResponse consultarPorDni(String dni) {
        if (!tokenConfigured) {
            throw new ReniecException("El servicio RENIEC no está configurado. " +
                    "Configure RENIEC_API_TOKEN en las variables de entorno.");
        }

        JsonNode root;
        try {
            root = webClient.post()
                    .uri("")
                    .accept(MediaType.APPLICATION_JSON)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(Map.of("dni", dni))
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .timeout(Duration.ofSeconds(10))
                    .block();
        } catch (WebClientResponseException e) {
            int status = e.getStatusCode().value();
            String body = e.getResponseBodyAsString();
            log.error("HTTP {} de apiperu para DNI {}: {}", status, dni, body);
            switch (status) {
                case 401 -> throw new ReniecException("Token del proveedor rechazado. Verifique el token en su panel de apiperu.dev y confirme el correo de la cuenta.");
                case 403 -> throw new ReniecException("Su plan de apiperu.dev no tiene acceso al endpoint DNI.");
                case 404 -> throw new ReniecException("DNI " + dni + " no encontrado en el padrón.");
                case 429 -> throw new ReniecException("Se agotaron las consultas del plan en apiperu.dev. Genere más crédito.");
                default -> throw new ReniecException("El servicio RENIEC está temporalmente no disponible. Intente nuevamente.");
            }
        } catch (ReniecException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error de red consultando apiperu para DNI {}: {}", dni, e.getMessage());
            throw new ReniecException("El servicio RENIEC está temporalmente no disponible. Intente nuevamente.");
        }

        if (root == null) {
            throw new ReniecException("El servicio RENIEC está temporalmente no disponible. Intente nuevamente.");
        }
        if (root.has("success") && !root.path("success").asBoolean(true)) {
            String code = root.path("code").asText("");
            String msg = root.path("message").asText("No autorizado por el proveedor RENIEC");
            if ("document_not_found".equals(code)) {
                throw new ReniecException("DNI " + dni + " no encontrado en el padrón.");
            }
            throw new ReniecException("Proveedor apiperu: " + msg);
        }

        JsonNode data = root.has("data") ? root.path("data") : root;
        String nombres = text(data, "nombres");
        String paterno = text(data, "apellido_paterno");
        String materno = text(data, "apellido_materno");

        if (nombres == null && paterno == null) {
            throw new ReniecException("DNI " + dni + " no encontrado en el padrón.");
        }

        return ReniecResponse.builder()
                .dni(dni)
                .nombres(nombres != null ? nombres : "")
                .apellidoPaterno(paterno != null ? paterno : "")
                .apellidoMaterno(materno != null ? materno : "")
                .nombreCompleto(((nombres != null ? nombres : "") + " " +
                        (paterno != null ? paterno : "") + " " +
                        (materno != null ? materno : "")).trim())
                .build();
    }

    private String text(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return (v != null && !v.isNull() && !v.asText().isBlank()) ? v.asText() : null;
    }
}
