package com.wtn.student.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.wtn.student.model.Student;

public interface StudentRepository
        extends JpaRepository<Student, Integer> {

    boolean existsByEmail(String email);

}