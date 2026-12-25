package com.wtn.student.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.wtn.student.model.Student;
import com.wtn.student.repository.StudentRepository;
import com.wtn.student.exception.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository repository;

    @InjectMocks
    private StudentService service;

    private Student student;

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
    void testAddStudent() {

        when(repository.existsByEmail(student.getEmail()))
                .thenReturn(false);

        when(repository.save(student)).thenAnswer(invocation -> {
            Student saved = invocation.getArgument(0);
            saved.setStudentId(1);
            return saved;
        });

        Student result = service.addStudent(student);

        assertNotNull(result);
        assertEquals(1, result.getStudentId());
        assertEquals("Akshaya", result.getStudentName());

        verify(repository).save(student);
    }

    // Test 2: Retrieve all students
    @Test
    void testGetAllStudents() {

        when(repository.findAll())
                .thenReturn(List.of(student));

        List<Student> result = service.getAllStudents();

        assertEquals(1, result.size());
        assertEquals("Akshaya", result.get(0).getStudentName());

        verify(repository).findAll();
    }

    // Test 3: Retrieve student by ID
    @Test
    void testGetStudentById() {

        when(repository.findById(1))
                .thenReturn(Optional.of(student));

        Student result = service.getStudentById(1);

        assertEquals(1, result.getStudentId());
        assertEquals("Akshaya", result.getStudentName());

        verify(repository).findById(1);
    }

    // Test 4: Student not found
    @Test
    void testStudentNotFound() {

        when(repository.findById(999))
                .thenReturn(Optional.empty());

        assertThrows(StudentNotFoundException.class,
                () -> service.getStudentById(999));
    }

    // Test 5: Delete student
    @Test
    void testDeleteStudent() {

        when(repository.findById(1))
                .thenReturn(Optional.of(student));

        service.deleteStudent(1);

        verify(repository).delete(student);
    }

    // Test 6: Duplicate student
    @Test
    void testDuplicateStudent() {

        when(repository.existsByEmail(student.getEmail()))
                .thenReturn(true);

        assertThrows(DuplicateStudentException.class,
                () -> service.addStudent(student));

        verify(repository, never()).save(any(Student.class));
    }

    // Test 7: Invalid marks
    @Test
    void testInvalidMarks() {

        student.setMarks(120.0);

        when(repository.existsByEmail(student.getEmail()))
                .thenReturn(false);

        assertThrows(InvalidMarksException.class,
                () -> service.addStudent(student));

        verify(repository, never()).save(any(Student.class));
    }
}