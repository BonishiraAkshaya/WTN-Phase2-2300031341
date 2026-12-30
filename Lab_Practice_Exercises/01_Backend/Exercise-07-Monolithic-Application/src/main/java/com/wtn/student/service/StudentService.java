package com.wtn.student.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.wtn.student.model.Student;
import com.wtn.student.model.Department;
import com.wtn.student.repository.StudentRepository;

@Service
public class StudentService {

    private final StudentRepository repository;
    private final DepartmentService departmentService;

    public StudentService(StudentRepository repository,
                          DepartmentService departmentService) {
        this.repository = repository;
        this.departmentService = departmentService;
    }

    public Student addStudent(Student student, Integer departmentId) {

        Department department =
                departmentService.getDepartmentById(departmentId);

        student.setDepartment(department);

        return repository.save(student);
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Student not found: " + id));
    }
}