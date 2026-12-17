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

/**
 * Adaptador para apisperu.com (dniruc.apisperu.com)
 *
 * Endpoint: GET https://dniruc.apisperu.com/api/v1/dni/{dni}?token={TOKEN}
 *
 * Configuración:
 *   RENIEC_PROVIDER=apisperu
 *   RENIEC_API_URL=https://dniruc.apisperu.com/api/v1/dni
 *   RENIEC_API_TOKEN=<token del panel en apisperu.com/admin/dniruc>
 */
@Service
@Slf4j
@ConditionalOnProperty(name = "reniec.provider", havingValue = "apisperu")
public class ApisPeruComReniecAdapter implements ReniecService {

    private final WebClient webClient;
    private final String apiToken;
    private final boolean tokenConfigured;

    public ApisPeruComReniecAdapter(
            @Value("${reniec.api.url:https://dniruc.apisperu.com/api/v1/dni}") String apiUrl,
            @Value("${reniec.api.token:}") String apiToken) {
        this.apiToken = apiToken;
        this.tokenConfigured = apiToken != null && !apiToken.isBlank()
                && !apiToken.startsWith("apis-token-placeholder");
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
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
            root = webClient.get()
                    .uri("/{numero}?token={token}", dni, apiToken)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .timeout(Duration.ofSeconds(10))
                    .block();
        } catch (WebClientResponseException e) {
            int status = e.getStatusCode().value();
            log.error("HTTP {} de apisperu.com para DNI {}: {}", status, dni, e.getResponseBodyAsString());
            if (status == 401 || status == 403) {
                throw new ReniecException("Token de apisperu.com inválido o sin autorización. Revise RENIEC_API_TOKEN.");
            }
            throw new ReniecException("El servicio RENIEC está temporalmente no disponible. Intente nuevamente.");
        } catch (Exception e) {
            log.error("Error de red consultando apisperu.com para DNI {}: {}", dni, e.getMessage());
            throw new ReniecException("El servicio RENIEC está temporalmente no disponible. Intente nuevamente.");
        }

        if (root == null) {
            throw new ReniecException("El servicio RENIEC está temporalmente no disponible. Intente nuevamente.");
        }

        Boolean success = root.has("success") ? root.path("success").asBoolean() : null;
        if (Boolean.FALSE.equals(success)) {
            throw new ReniecException("DNI " + dni + " no encontrado en el padrón.");
        }

        String nombres = text(root, "nombres");
        String paterno = text(root, "apellidoPaterno");
        String materno = text(root, "apellidoMaterno");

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

    private String text(JsonNode n, String field) {
        JsonNode v = n.get(field);
        return (v != null && !v.isNull() && !v.asText().isBlank()) ? v.asText() : null;
    }
}
