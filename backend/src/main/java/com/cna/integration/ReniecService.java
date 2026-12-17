package com.cna.integration;

import com.cna.dto.response.ReniecResponse;

public interface ReniecService {
    ReniecResponse consultarPorDni(String dni);
}
