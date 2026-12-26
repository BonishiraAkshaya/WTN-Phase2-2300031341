-- Exercise 13: GenAI-assisted Database Verification

-- 1. Student Service Database

USE wtn_student_service_db;

SHOW TABLES;

SELECT * FROM departments;

SELECT * FROM students;

SELECT COUNT(*) AS total_students
FROM students;


-- 2. Course Service Database

USE wtn_course_service_db;

SHOW TABLES;

SELECT * FROM courses;

SELECT COUNT(*) AS total_courses
FROM courses;


-- 3. Marks Service Database

USE wtn_marks_service_db;

SHOW TABLES;

SELECT * FROM marks;

SELECT COUNT(*) AS total_marks_records
FROM marks;


-- 4. Check for invalid marks

SELECT *
FROM marks
WHERE marks < 0 OR marks > 100;


-- 5. Marks statistics

SELECT
    MIN(marks) AS minimum_marks,
    MAX(marks) AS maximum_marks,
    AVG(marks) AS average_marks
FROM marks;