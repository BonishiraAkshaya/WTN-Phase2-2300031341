package com.wtn.marks.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.wtn.marks.model.Marks;
import com.wtn.marks.service.MarksService;

@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService marksService;

    public MarksController(MarksService marksService) {
        this.marksService = marksService;
    }

    @PostMapping
    public ResponseEntity<Marks> addMarks(
            @RequestParam Integer studentId,
            @RequestParam Integer courseId,
            @RequestParam Double score) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(marksService.addMarks(studentId, courseId, score));
    }

    @GetMapping
    public List<Marks> getAllMarks() {
        return marksService.getAllMarks();
    }

    @GetMapping("/{id}")
    public Marks getMarksById(@PathVariable Integer id) {
        return marksService.getMarksById(id);
    }
}