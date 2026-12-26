package com.wtn.student.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.wtn.student.model.Department;

public interface DepartmentRepository
        extends JpaRepository<Department, Integer> {
}