
package com.wtn.student.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.wtn.student.model.Student;
import com.wtn.student.model.Department;
import com.wtn.student.repository.StudentRepository;
import com.wtn.student.repository.DepartmentRepository;
import com.wtn.student.kafka.StudentEventProducer;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final StudentEventProducer studentEventProducer;

    public StudentService(
            StudentRepository studentRepository,
            DepartmentRepository departmentRepository,
            StudentEventProducer studentEventProducer) {

        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.studentEventProducer = studentEventProducer;
    }

    public Student addStudent(Student student, Integer departmentId) {

        Department department = departmentRepository
                .findById(departmentId)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Department not found"));

        student.setDepartment(department);

        // Save student in MySQL
        Student savedStudent = studentRepository.save(student);

        // Publish student registration event to Kafka
        studentEventProducer.publishStudentEvent(savedStudent);

        return savedStudent;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Student getStudentById(Integer id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Student not found"));
    }
}
