package com.wtn.student.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.wtn.student.model.Student;
import com.wtn.student.service.StudentService;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student addStudent(
            @RequestBody Student student,
            @RequestParam("departmentId") Integer departmentId) {

        return service.addStudent(student, departmentId);
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return service.getAllStudents();
    }

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable("id") Integer id) {
        return service.getStudentById(id);
    }
}