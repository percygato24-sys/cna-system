package com.cna;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class CnaApplication {
    public static void main(String[] args) {
        SpringApplication.run(CnaApplication.class, args);
    }
}
