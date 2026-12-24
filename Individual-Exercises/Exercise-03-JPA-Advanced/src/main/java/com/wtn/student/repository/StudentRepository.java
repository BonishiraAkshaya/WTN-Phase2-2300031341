package com.wtn.student.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.wtn.student.model.Student;

public interface StudentRepository extends JpaRepository<Student, Integer> {

    List<Student> findByDepartment(String department);

}