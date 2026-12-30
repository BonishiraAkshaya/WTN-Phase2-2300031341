package com.wtn.student.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.wtn.student.model.Student;
import com.wtn.student.repository.StudentRepository;
import com.wtn.student.exception.*;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentRepository repository;

    public StudentController(StudentRepository repository) {
        this.repository = repository;
    }

    // Create student
    @PostMapping
    public ResponseEntity<Student> addStudent(
            @Valid @RequestBody Student student) {

        if (repository.existsByEmail(student.getEmail())) {
            throw new DuplicateStudentException(
                    "Student with this email already exists");
        }

        validateMarks(student.getMarks());

        student.setStudentId(null);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(repository.save(student));
    }

    // Get all students
    @GetMapping
    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    // Get student by ID
    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Integer id) {

        return repository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(
                        "Student not found with ID: " + id));
    }

    // Update student
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Integer id,
            @Valid @RequestBody Student student) {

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

    // Delete student
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @PathVariable Integer id) {

        Student student = getStudentById(id);

        repository.delete(student);

        return ResponseEntity.ok("Student deleted successfully");
    }

    // Update marks
    @PatchMapping("/{id}/marks")
    public Student updateMarks(
            @PathVariable Integer id,
            @RequestParam Double marks) {

        Student student = getStudentById(id);

        validateMarks(marks);

        student.setMarks(marks);

        return repository.save(student);
    }

    // Custom marks validation
    private void validateMarks(Double marks) {

        if (marks == null || !Double.isFinite(marks)
                || marks < 0 || marks > 100) {

            throw new InvalidMarksException(
                    "Marks must be between 0 and 100");
        }
    }
}