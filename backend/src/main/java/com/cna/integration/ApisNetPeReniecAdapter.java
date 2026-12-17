package com.cna.integration;

import com.cna.dto.response.ReniecResponse;
import com.cna.exception.ReniecException;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.core.publisher.Mono;

import java.time.Duration;

/**
 * Adaptador para la API de RENIEC usando apis.net.pe
 *
 * Para configurar el proveedor real:
 *   1. Registrarse en https://apis.net.pe
 *   2. Obtener el token de acceso
 *   3. Configurar en variables de entorno:
 *      RENIEC_API_URL=https://api.apis.net.pe/v2/reniec/dni
 *      RENIEC_API_TOKEN=apis-token-xxxxxxxx
 *
 * Proveedor alternativo: apiperu.dev
 *   RENIEC_API_URL=https://dniruc.apiperu.dev/api/dni
 *   RENIEC_API_TOKEN=tu-token-apiperu
 */
@Service
@Slf4j
@ConditionalOnProperty(name = "reniec.provider", havingValue = "apisnet", matchIfMissing = true)
public class ApisNetPeReniecAdapter implements ReniecService {

    private final WebClient webClient;
    private final String apiToken;
    private final boolean tokenConfigured;

    public ApisNetPeReniecAdapter(
            @Value("${reniec.api.url:https://api.apis.net.pe/v2/dni}") String apiUrl,
            @Value("${reniec.api.token:apis-token-placeholder}") String apiToken) {
        this.apiToken = apiToken;
        this.tokenConfigured = !apiToken.startsWith("apis-token-placeholder");
        this.webClient = WebClient.builder()
                .baseUrl(apiUrl)
                .defaultHeader("Authorization", "Bearer " + apiToken)
                .defaultHeader("Content-Type", "application/json")
                .build();
    }

    @Override
    public ReniecResponse consultarPorDni(String dni) {
        if (!tokenConfigured) {
            throw new ReniecException("El servicio RENIEC no está configurado. " +
                    "Configure RENIEC_API_URL y RENIEC_API_TOKEN en las variables de entorno.");
        }

        try {
            ApisNetPeDto dto = webClient.get()
                    .uri("?numero=" + dni)
                    .retrieve()
                    .bodyToMono(ApisNetPeDto.class)
                    .timeout(Duration.ofSeconds(10))
                    .block();

            if (dto == null || dto.getNombres() == null) {
                throw new ReniecException("DNI no encontrado en el padrón electoral");
            }

            return ReniecResponse.builder()
                    .dni(dni)
                    .nombres(dto.getNombres())
                    .apellidoPaterno(dto.getApellidoPaterno())
                    .apellidoMaterno(dto.getApellidoMaterno())
                    .nombreCompleto(dto.getNombres() + " " + dto.getApellidoPaterno() + " " + dto.getApellidoMaterno())
                    .build();

        } catch (WebClientResponseException.NotFound e) {
            throw new ReniecException("DNI " + dni + " no encontrado en el padrón electoral");
        } catch (WebClientResponseException.Unauthorized e) {
            throw new ReniecException("Token RENIEC inválido. Verifique la configuración del proveedor.");
        } catch (ReniecException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error consultando RENIEC para DNI {}: {}", dni, e.getMessage());
            throw new ReniecException("El servicio RENIEC está temporalmente no disponible. Intente nuevamente.");
        }
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    private static class ApisNetPeDto {
        @JsonProperty("nombres")
        private String nombres;

        @JsonProperty("apellidoPaterno")
        private String apellidoPaterno;

        @JsonProperty("apellidoMaterno")
        private String apellidoMaterno;

        @JsonProperty("numero")
        private String numero;
    }
}
