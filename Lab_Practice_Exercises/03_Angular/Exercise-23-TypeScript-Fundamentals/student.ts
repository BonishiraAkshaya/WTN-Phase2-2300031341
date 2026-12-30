class Student {
    studentId: number;
    studentName: string;
    department: string;
    marks: number;

    constructor(id: number, name: string, department: string, marks: number) {
        this.studentId = id;
        this.studentName = name;
        this.department = department;
        this.marks = marks;
    }

    displayDetails(): void {
        console.log("Student ID:", this.studentId);
        console.log("Student Name:", this.studentName);
        console.log("Department:", this.department);
        console.log("Marks:", this.marks);
    }

    getResult(): string {
        return this.marks >= 40 ? "Pass" : "Fail";
    }
}

const student = new Student(101, "Akshaya", "CSE", 92);

student.displayDetails();
console.log("Result:", student.getResult());