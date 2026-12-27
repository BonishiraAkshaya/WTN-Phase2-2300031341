"use strict";
// Parent class
class Person {
    name;
    constructor(name) {
        this.name = name;
    }
    introduce() {
        console.log("Name:", this.name);
    }
}
// Child class
class CollegeStudent extends Person {
    studentId;
    studentName;
    department;
    constructor(id, name, department) {
        super(name);
        this.studentId = id;
        this.studentName = name;
        this.department = department;
    }
    displayDetails() {
        console.log("Student ID:", this.studentId);
        console.log("Student Name:", this.studentName);
        console.log("Department:", this.department);
    }
}
const collegeStudent = new CollegeStudent(102, "Akshaya", "CSE");
console.log("--- Inheritance Example ---");
collegeStudent.introduce();
console.log("--- Interface Example ---");
collegeStudent.displayDetails();
