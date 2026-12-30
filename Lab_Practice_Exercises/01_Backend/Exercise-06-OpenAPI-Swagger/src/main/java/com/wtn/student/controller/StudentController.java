package com.wtn.student.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.wtn.student.model.Student;
import com.wtn.student.repository.StudentRepository;
import com.wtn.student.exception.StudentNotFoundException;
import com.wtn.student.exception.DuplicateStudentException;

import jakarta.validation.Valid;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/students")
@Tag(name = "Student Management",
     description = "APIs for managing student records")
public class StudentController {

    private final StudentRepository repository;

    public StudentController(StudentRepository repository) {
        this.repository = repository;
    }

    // Create student
    @Operation(summary = "Add a new student",
               description = "Creates a student record in the database")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Student created"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "409", description = "Duplicate email")
    })
    @PostMapping
    public ResponseEntity<Student> addStudent(
            @Valid @RequestBody Student student) {

        if (repository.existsByEmail(student.getEmail())) {
            throw new DuplicateStudentException("Email already exists");
        }

        student.setStudentId(null);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(repository.save(student));
    }

    // Get all students
    @Operation(summary = "Get all students",
               description = "Retrieves all student records")
    @ApiResponse(responseCode = "200", description = "Students retrieved")
    @GetMapping
    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    // Get student by ID
    @Operation(summary = "Get student by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student found"),
        @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @GetMapping("/{id}")
    public Student getStudentById(
            @Parameter(description = "Unique student ID", example = "1")
            @PathVariable Integer id) {

        return repository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException(
                        "Student not found with ID: " + id));
    }

    // Update student
    @Operation(summary = "Update student details")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student updated"),
        @ApiResponse(responseCode = "400", description = "Invalid input"),
        @ApiResponse(responseCode = "404", description = "Student not found"),
        @ApiResponse(responseCode = "409", description = "Duplicate email")
    })
    @PutMapping("/{id}")
    public Student updateStudent(
            @Parameter(description = "Student ID", example = "1")
            @PathVariable Integer id,
            @Valid @RequestBody Student student) {

        Student existing = getStudentById(id);

        if (!existing.getEmail().equals(student.getEmail())
                && repository.existsByEmail(student.getEmail())) {
            throw new DuplicateStudentException("Email already exists");
        }

        existing.setStudentName(student.getStudentName());
        existing.setDepartment(student.getDepartment());
        existing.setEmail(student.getEmail());
        existing.setMarks(student.getMarks());

        return repository.save(existing);
    }

    // Delete student
    @Operation(summary = "Delete student by ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Student deleted"),
        @ApiResponse(responseCode = "404", description = "Student not found")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @Parameter(description = "Student ID", example = "1")
            @PathVariable Integer id) {

        Student student = getStudentById(id);
        repository.delete(student);

        return ResponseEntity.ok("Student deleted successfully");
    }
}