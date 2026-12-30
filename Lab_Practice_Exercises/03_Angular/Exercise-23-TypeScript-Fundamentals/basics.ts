// Variables and data types
let studentName: string = "Akshaya";
let studentId: number = 101;
let isActive: boolean = true;

console.log("Student Name:", studentName);
console.log("Student ID:", studentId);
console.log("Active:", isActive);

// Arrays
let marks: number[] = [85, 90, 95, 80, 92];

console.log("Marks:", marks);

// Function and loop
function calculateTotal(marks: number[]): number {
    let total = 0;

    for (let mark of marks) {
        total += mark;
    }

    return total;
}

let total = calculateTotal(marks);
let average = total / marks.length;

console.log("Total Marks:", total);
console.log("Average Marks:", average);

// Conditional statement
if (average >= 40) {
    console.log("Result: Pass");
} else {
    console.log("Result: Fail");
}