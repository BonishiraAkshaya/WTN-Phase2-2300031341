package com.wtn.student.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI studentOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("Student Management REST API")
                        .description("REST API for managing student records")
                        .version("1.0")
                        .contact(new Contact()
                                .name("Bonishira Akshaya")));
    }
}