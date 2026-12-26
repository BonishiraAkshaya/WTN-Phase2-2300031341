package com.wtn.gateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator customRoutes(RouteLocatorBuilder builder) {

        return builder.routes()

                .route("student-service", r -> r
                        .path("/api/students/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://student-service"))

                .route("course-service", r -> r
                        .path("/api/courses/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://course-service"))

                .route("marks-service", r -> r
                        .path("/api/marks/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://marks-service"))

                .build();
    }
}