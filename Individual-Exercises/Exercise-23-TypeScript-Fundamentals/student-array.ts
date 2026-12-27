class StudentRecord {
    constructor(
        public studentId: number,
        public studentName: string,
        public department: string,
        public marks: number
    ) {}

    displayDetails(): void {
        console.log(
            `${this.studentId} | ${this.studentName} | ${this.department} | ${this.marks}`
        );
    }
}

// Array of student objects
const students: StudentRecord[] = [
    new StudentRecord(101, "Akshaya", "CSE", 92),
    new StudentRecord(102, "Priya", "ECE", 85),
    new StudentRecord(103, "Rahul", "CSE", 78),
    new StudentRecord(104, "Sneha", "IT", 95),
    new StudentRecord(105, "Arjun", "EEE", 88)
];

console.log("----- Student Records -----");
console.log("ID | Name | Department | Marks");

for (const student of students) {
    student.displayDetails();
}

console.log("Total Students:", students.length);