package com.wtn.student.dto;

public record CourseResponse(
    Integer courseId,
    String courseName,
    Integer credits
) {
}