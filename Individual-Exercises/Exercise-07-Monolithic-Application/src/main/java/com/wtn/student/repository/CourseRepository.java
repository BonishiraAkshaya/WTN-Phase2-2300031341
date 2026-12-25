package com.wtn.student.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.wtn.student.model.Course;

public interface CourseRepository
        extends JpaRepository<Course, Integer> {
}