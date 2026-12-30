package com.wtn.course.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.wtn.course.model.Course;

public interface CourseRepository
        extends JpaRepository<Course, Integer> {
}