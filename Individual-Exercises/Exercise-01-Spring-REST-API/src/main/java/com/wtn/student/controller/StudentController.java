
package com.wtn.student.controller;

import java.util.ArrayList;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.wtn.student.model.Student;

@RestController
@RequestMapping("/students")
public class StudentController {

    private List<Student> students = new ArrayList<>();

    public StudentController() {

        students.add(new Student(1, "Akshaya", "CSE",
                "akshaya@example.com", 92));

        students.add(new Student(2, "Priya", "ECE",
                "priya@example.com", 85));

        students.add(new Student(3, "Rahul", "IT",
                "rahul@example.com", 88));
    }

    // Retrieve all students
    @GetMapping
    public List<Student> getAllStudents() {
        return students;
    }

    // Retrieve a student by ID
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(
            @PathVariable("id") int id) {

        for (Student student : students) {
            if (student.getStudentId() == id) {
                return ResponseEntity.ok(student);
            }
        }

        return ResponseEntity.notFound().build();
    }
 // Add a new student
    @PostMapping
    public ResponseEntity<Student> addStudent(@RequestBody Student student) {

        for (Student existingStudent : students) {
            if (existingStudent.getStudentId() == student.getStudentId()) {
                return ResponseEntity.status(409).build();
            }
        }

        students.add(student);
        return ResponseEntity.status(201).body(student);
    }
 // Update an existing student
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(
            @PathVariable("id") int id,
            @RequestBody Student updatedStudent) {

        for (Student student : students) {
            if (student.getStudentId() == id) {

                student.setStudentName(updatedStudent.getStudentName());
                student.setDepartment(updatedStudent.getDepartment());
                student.setEmail(updatedStudent.getEmail());
                student.setMarks(updatedStudent.getMarks());

                return ResponseEntity.ok(student);
            }
        }

        return ResponseEntity.notFound().build();
    }
 // Delete a student by ID
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @PathVariable("id") int id) {

        for (Student student : students) {
            if (student.getStudentId() == id) {
                students.remove(student);
                return ResponseEntity.ok("Student deleted successfully");
            }
        }

        return ResponseEntity.status(404).body("Student not found");
    }
}
