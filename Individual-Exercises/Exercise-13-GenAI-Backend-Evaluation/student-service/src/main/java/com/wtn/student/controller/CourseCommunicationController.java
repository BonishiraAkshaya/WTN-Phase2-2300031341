
package com.wtn.student.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.wtn.student.client.CourseClient;
import com.wtn.student.dto.CourseResponse;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;

@RestController
@RequestMapping("/students/courses")
public class CourseCommunicationController {

    private final CourseClient courseClient;
    private final CircuitBreaker circuitBreaker;

    public CourseCommunicationController(
            CourseClient courseClient,
            CircuitBreakerRegistry registry) {

        this.courseClient = courseClient;
        this.circuitBreaker = registry.circuitBreaker("courseService");

        // Monitor circuit breaker state transitions
        circuitBreaker.getEventPublisher()
                .onStateTransition(event ->
                        System.out.println(
                                "Circuit Breaker State: "
                                + event.getStateTransition()));
    }

    // Get course details using Circuit Breaker
    @GetMapping("/{id}")
    public ResponseEntity<?> getCourse(
            @PathVariable("id") Integer id) {

        try {
            CourseResponse response = circuitBreaker.executeSupplier(
                    () -> courseClient.getCourseById(id));

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return fallbackCourse(id);
        }
    }

    // Fallback response when Course Service is unavailable
    private ResponseEntity<?> fallbackCourse(Integer id) {

        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of(
                        "courseId", id,
                        "message", "Course Service is temporarily unavailable",
                        "circuitBreakerState",
                        circuitBreaker.getState().name()
                ));
    }

    // Check current circuit breaker state
    @GetMapping("/circuit-state")
    public Map<String, Object> getCircuitState() {

        return Map.of(
                "name", circuitBreaker.getName(),
                "state", circuitBreaker.getState().name(),
                "failureRate", circuitBreaker.getMetrics().getFailureRate(),
                "failedCalls", circuitBreaker.getMetrics().getNumberOfFailedCalls(),
                "successfulCalls", circuitBreaker.getMetrics().getNumberOfSuccessfulCalls()
        );
    }
}
