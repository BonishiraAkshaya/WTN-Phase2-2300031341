package com.wtn.student.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.wtn.student.model.Marks;
import com.wtn.student.service.MarksService;

@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService service;

    public MarksController(MarksService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Marks addMarks(
            @RequestParam("studentId") Integer studentId,
            @RequestParam("courseId") Integer courseId,
            @RequestParam("score") Double score) {

        return service.addMarks(studentId, courseId, score);
    }

    @GetMapping
    public List<Marks> getAllMarks() {
        return service.getAllMarks();
    }
}