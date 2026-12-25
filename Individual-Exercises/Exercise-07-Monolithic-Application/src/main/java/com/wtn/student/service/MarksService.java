package com.wtn.student.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.wtn.student.model.Marks;
import com.wtn.student.model.Student;
import com.wtn.student.model.Course;
import com.wtn.student.repository.MarksRepository;

@Service
public class MarksService {

    private final MarksRepository repository;
    private final StudentService studentService;
    private final CourseService courseService;

    public MarksService(MarksRepository repository,
                        StudentService studentService,
                        CourseService courseService) {

        this.repository = repository;
        this.studentService = studentService;
        this.courseService = courseService;
    }

    public Marks addMarks(Integer studentId,
                          Integer courseId,
                          Double score) {

        if (score == null || !Double.isFinite(score)
                || score < 0 || score > 100) {
            throw new IllegalArgumentException(
                    "Marks must be between 0 and 100");
        }

        Student student = studentService.getStudentById(studentId);
        Course course = courseService.getCourseById(courseId);

        Marks marks = new Marks();
        marks.setStudent(student);
        marks.setCourse(course);
        marks.setMarks(score);

        return repository.save(marks);
    }

    public List<Marks> getAllMarks() {
        return repository.findAll();
    }
}