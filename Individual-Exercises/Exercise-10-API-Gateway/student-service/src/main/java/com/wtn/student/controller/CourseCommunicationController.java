package com.wtn.student.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.wtn.student.client.CourseClient;
import com.wtn.student.dto.CourseResponse;

@RestController
@RequestMapping("/students/courses")
public class CourseCommunicationController {

    private final CourseClient courseClient;

    public CourseCommunicationController(CourseClient courseClient) {
        this.courseClient = courseClient;
    }

    @GetMapping("/{id}")
    public CourseResponse getCourse(@PathVariable("id") Integer id) {
        return courseClient.getCourseById(id);
    }
}