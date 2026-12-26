package com.wtn.course.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.wtn.course.model.Course;
import com.wtn.course.repository.CourseRepository;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository courseRepository;

    @InjectMocks
    private CourseService courseService;

    @Test
    void testAddCourse() {

        Course course = new Course();
        course.setCourseId(1);
        course.setCourseName("Java Programming");
        course.setCredits(4);

        when(courseRepository.save(course))
                .thenReturn(course);

        Course result = courseService.addCourse(course);

        assertNotNull(result);
        assertEquals("Java Programming", result.getCourseName());
        assertEquals(4, result.getCredits());

        verify(courseRepository).save(course);
    }

    @Test
    void testGetAllCourses() {

        Course course = new Course();
        course.setCourseName("Java Programming");

        when(courseRepository.findAll())
                .thenReturn(List.of(course));

        List<Course> result = courseService.getAllCourses();

        assertEquals(1, result.size());
        assertEquals("Java Programming",
                result.get(0).getCourseName());
    }

    @Test
    void testGetCourseByIdSuccess() {

        Course course = new Course();
        course.setCourseId(1);
        course.setCourseName("Java Programming");
        course.setCredits(4);

        when(courseRepository.findById(1))
                .thenReturn(Optional.of(course));

        Course result = courseService.getCourseById(1);

        assertEquals(1, result.getCourseId());
        assertEquals("Java Programming", result.getCourseName());
        assertEquals(4, result.getCredits());
    }

    @Test
    void testGetCourseByIdNotFound() {

        when(courseRepository.findById(99))
                .thenReturn(Optional.empty());

        assertThrows(IllegalArgumentException.class,
                () -> courseService.getCourseById(99));
    }
}