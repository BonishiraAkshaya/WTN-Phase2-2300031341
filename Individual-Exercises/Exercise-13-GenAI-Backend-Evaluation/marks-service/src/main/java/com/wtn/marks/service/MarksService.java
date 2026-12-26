package com.wtn.marks.service;

import java.util.List;
import org.springframework.stereotype.Service;
import com.wtn.marks.model.Marks;
import com.wtn.marks.repository.MarksRepository;

@Service
public class MarksService {

    private final MarksRepository marksRepository;

    public MarksService(MarksRepository marksRepository) {
        this.marksRepository = marksRepository;
    }

    public Marks addMarks(Integer studentId, Integer courseId, Double score) {

        if (studentId <= 0 || courseId <= 0) {
            throw new IllegalArgumentException("Invalid student or course ID");
        }

        if (!Double.isFinite(score) || score < 0 || score > 100) {
            throw new IllegalArgumentException("Marks must be between 0 and 100");
        }

        Marks marks = new Marks();
        marks.setStudentId(studentId);
        marks.setCourseId(courseId);
        marks.setMarks(score);

        return marksRepository.save(marks);
    }

    public List<Marks> getAllMarks() {
        return marksRepository.findAll();
    }

    public Marks getMarksById(Integer id) {
        return marksRepository.findById(id)
                .orElseThrow(() ->
                    new IllegalArgumentException("Marks not found"));
    }
}