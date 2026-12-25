package com.wtn.student.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.wtn.student.model.Student;
import com.wtn.student.service.StudentService;
import com.wtn.student.exception.StudentNotFoundException;
import com.wtn.student.exception.DuplicateStudentException;

@WebMvcTest(StudentController.class)
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private StudentService service;

    private Student student;

    private final String studentJson = """
            {
                "studentName": "Akshaya",
                "department": "CSE",
                "email": "akshaya@gmail.com",
                "marks": 95
            }
            """;

    @BeforeEach
    void setUp() {

        student = new Student();
        student.setStudentId(1);
        student.setStudentName("Akshaya");
        student.setDepartment("CSE");
        student.setEmail("akshaya@gmail.com");
        student.setMarks(95.0);
    }

    // Test 1: Create student
    @Test
    void testAddStudent() throws Exception {

        when(service.addStudent(any(Student.class)))
                .thenReturn(student);

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(studentJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value(1))
                .andExpect(jsonPath("$.studentName").value("Akshaya"));
    }

    // Test 2: Retrieve all students
    @Test
    void testGetAllStudents() throws Exception {

        when(service.getAllStudents())
                .thenReturn(List.of(student));

        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].studentName").value("Akshaya"));
    }

    // Test 3: Retrieve student by ID
    @Test
    void testGetStudentById() throws Exception {

        when(service.getStudentById(1))
                .thenReturn(student);

        mockMvc.perform(get("/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentId").value(1));
    }

    // Test 4: Student not found
    @Test
    void testStudentNotFound() throws Exception {

        when(service.getStudentById(999))
                .thenThrow(new StudentNotFoundException(
                        "Student not found with ID: 999"));

        mockMvc.perform(get("/students/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message")
                        .value("Student not found with ID: 999"));
    }

    // Test 5: Update student
    @Test
    void testUpdateStudent() throws Exception {

        student.setMarks(98.0);

        when(service.updateStudent(eq(1), any(Student.class)))
                .thenReturn(student);

        mockMvc.perform(put("/students/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(studentJson.replace("95", "98")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(98.0));
    }

    // Test 6: Delete student
    @Test
    void testDeleteStudent() throws Exception {

        mockMvc.perform(delete("/students/1"))
                .andExpect(status().isOk())
                .andExpect(content()
                        .string("Student deleted successfully"));

        verify(service).deleteStudent(1);
    }

    // Test 7: Duplicate student
    @Test
    void testDuplicateStudent() throws Exception {

        when(service.addStudent(any(Student.class)))
                .thenThrow(new DuplicateStudentException(
                        "Student with this email already exists"));

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(studentJson))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message")
                        .value("Student with this email already exists"));
    }

    // Test 8: Invalid student name
    @Test
    void testInvalidStudentName() throws Exception {

        String invalidJson = """
                {
                    "studentName": "",
                    "department": "CSE",
                    "email": "student@gmail.com",
                    "marks": 85
                }
                """;

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.studentName")
                        .value("Student name cannot be empty"));
    }
}