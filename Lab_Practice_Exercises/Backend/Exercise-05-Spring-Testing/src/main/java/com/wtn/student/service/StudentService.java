package com.wtn.student.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.wtn.student.model.Student;
import com.wtn.student.repository.StudentRepository;
import com.wtn.student.exception.*;

@Service
public class StudentService {

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    public Student addStudent(Student student) {

        if (repository.existsByEmail(student.getEmail())) {
            throw new DuplicateStudentException(
                    "Student with this email already exists");
        }

        validateMarks(student.getMarks());
        student.setStudentId(null);

        return repository.save(student);
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Integer id) {

        return repository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(
                        "Student not found with ID: " + id));
    }

    public Student updateStudent(Integer id, Student student) {

        Student existing = getStudentById(id);

        if (!existing.getEmail().equalsIgnoreCase(student.getEmail())
                && repository.existsByEmail(student.getEmail())) {

            throw new DuplicateStudentException(
                    "Student with this email already exists");
        }

        validateMarks(student.getMarks());

        existing.setStudentName(student.getStudentName());
        existing.setDepartment(student.getDepartment());
        existing.setEmail(student.getEmail());
        existing.setMarks(student.getMarks());

        return repository.save(existing);
    }

    public void deleteStudent(Integer id) {

        Student student = getStudentById(id);
        repository.delete(student);
    }

    private void validateMarks(Double marks) {

        if (marks == null || !Double.isFinite(marks)
                || marks < 0 || marks > 100) {

            throw new InvalidMarksException(
                    "Marks must be between 0 and 100");
        }
    }
}