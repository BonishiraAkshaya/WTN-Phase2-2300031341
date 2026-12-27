"use strict";
class Student {
    studentId;
    studentName;
    department;
    marks;
    constructor(id, name, department, marks) {
        this.studentId = id;
        this.studentName = name;
        this.department = department;
        this.marks = marks;
    }
    displayDetails() {
        console.log("Student ID:", this.studentId);
        console.log("Student Name:", this.studentName);
        console.log("Department:", this.department);
        console.log("Marks:", this.marks);
    }
    getResult() {
        return this.marks >= 40 ? "Pass" : "Fail";
    }
}
const student = new Student(101, "Akshaya", "CSE", 92);
student.displayDetails();
console.log("Result:", student.getResult());
