package com.wtn.student.exception;

public class InvalidMarksException extends RuntimeException {

    public InvalidMarksException(String message) {
        super(message);
    }
}