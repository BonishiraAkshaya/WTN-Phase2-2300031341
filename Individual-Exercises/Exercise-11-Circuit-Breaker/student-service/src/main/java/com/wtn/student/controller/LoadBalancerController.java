package com.wtn.student.controller;

import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import com.wtn.student.dto.CourseResponse;

@RestController
@RequestMapping("/students/loadbalanced")
public class LoadBalancerController {

    private final RestClient restClient;

    public LoadBalancerController(
            @LoadBalanced RestClient.Builder builder) {
        this.restClient = builder.build();
    }

    @GetMapping("/courses/{id}")
    public CourseResponse getCourse(@PathVariable("id") Integer id) {

        return restClient.get()
                .uri("http://course-service/courses/{id}", id)
                .retrieve()
                .body(CourseResponse.class);
    }
}