package com.wtn.student.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import io.swagger.v3.oas.annotations.media.Schema;

@Entity
@Table(name = "students")
@Schema(description = "Student information")
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Unique student ID",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Integer studentId;

    @NotBlank(message = "Student name cannot be empty")
    @Column(nullable = false)
    @Schema(description = "Name of the student", example = "Akshaya")
    private String studentName;

    @Schema(description = "Student department", example = "CSE")
    private String department;

    @NotBlank(message = "Email cannot be empty")
    @Email(message = "Enter a valid email address")
    @Column(nullable = false, unique = true)
    @Schema(description = "Student email address",
            example = "student@example.com")
    private String email;

    @NotNull(message = "Marks cannot be empty")
    @DecimalMin(value = "0", message = "Marks cannot be less than 0")
    @DecimalMax(value = "100", message = "Marks cannot exceed 100")
    @Column(nullable = false)
    @Schema(description = "Student marks between 0 and 100",
            example = "95")
    private Double marks;

    public Student() {
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Double getMarks() {
        return marks;
    }

    public void setMarks(Double marks) {
        this.marks = marks;
    }
}