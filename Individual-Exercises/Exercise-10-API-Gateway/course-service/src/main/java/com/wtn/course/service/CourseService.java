package com.wtn.course.service;

import java.util.List;
import org.springframework.stereotype.Service;

import com.wtn.course.model.Course;
import com.wtn.course.repository.CourseRepository;

@Service
public class CourseService {

    private final CourseRepository repository;

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    public Course addCourse(Course course) {
        return repository.save(course);
    }

    public List<Course> getAllCourses() {
        return repository.findAll();
    }

    public Course getCourseById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Course not found: " + id));
    }
}