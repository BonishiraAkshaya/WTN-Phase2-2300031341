// Interface
interface StudentDetails {
    studentId: number;
    studentName: string;
    displayDetails(): void;
}

// Parent class
class Person {
    name: string;

    constructor(name: string) {
        this.name = name;
    }

    introduce(): void {
        console.log("Name:", this.name);
    }
}

// Child class
class CollegeStudent extends Person implements StudentDetails {
    studentId: number;
    studentName: string;
    department: string;

    constructor(id: number, name: string, department: string) {
        super(name);
        this.studentId = id;
        this.studentName = name;
        this.department = department;
    }

    displayDetails(): void {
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