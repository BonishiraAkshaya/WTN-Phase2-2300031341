package com.wtn.student.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.wtn.student.model.Student;
import com.wtn.student.model.Department;
import com.wtn.student.repository.StudentRepository;
import com.wtn.student.repository.DepartmentRepository;
import com.wtn.student.kafka.StudentEventProducer;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private StudentEventProducer studentEventProducer;

    @InjectMocks
    private StudentService studentService;

    @Test
    void testAddStudentSuccess() {

        Department department = new Department();
        department.setDepartmentId(1);
        department.setDepartmentName("CSE");

        Student student = new Student();
        student.setStudentId(1);
        student.setStudentName("Akshaya");
        student.setEmail("akshaya@example.com");

        when(departmentRepository.findById(1))
                .thenReturn(Optional.of(department));

        when(studentRepository.save(student))
                .thenReturn(student);

        Student result = studentService.addStudent(student, 1);

        assertNotNull(result);
        assertEquals("Akshaya", result.getStudentName());
        assertEquals(department, result.getDepartment());

        verify(studentRepository).save(student);
        verify(studentEventProducer).publishStudentEvent(student);
    }

    @Test
    void testAddStudentInvalidDepartment() {

        Student student = new Student();

        when(departmentRepository.findById(99))
                .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> studentService.addStudent(student, 99));

        verifyNoInteractions(studentRepository);
        verifyNoInteractions(studentEventProducer);
    }

    @Test
    void testGetAllStudents() {

        Student student = new Student();
        student.setStudentName("Akshaya");

        when(studentRepository.findAll())
                .thenReturn(List.of(student));

        List<Student> result = studentService.getAllStudents();

        assertEquals(1, result.size());
        assertEquals("Akshaya", result.get(0).getStudentName());
    }

    @Test
    void testGetStudentByIdSuccess() {

        Student student = new Student();
        student.setStudentId(1);
        student.setStudentName("Akshaya");

        when(studentRepository.findById(1))
                .thenReturn(Optional.of(student));

        Student result = studentService.getStudentById(1);

        assertEquals(1, result.getStudentId());
        assertEquals("Akshaya", result.getStudentName());
    }

    @Test
    void testGetStudentByIdNotFound() {

        when(studentRepository.findById(99))
                .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> studentService.getStudentById(99));
    }
}