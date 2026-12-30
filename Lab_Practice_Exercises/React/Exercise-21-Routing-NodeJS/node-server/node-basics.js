const fs = require("fs");

// Buffer
const buffer = Buffer.from("Student Management System");

console.log("Buffer:", buffer);
console.log("Buffer to String:", buffer.toString());

// File System
fs.writeFileSync("student.txt", "Student Name: Akshaya");

console.log("File created successfully");

const data = fs.readFileSync("student.txt", "utf8");

console.log("File Content:", data);

// Streams
const readStream = fs.createReadStream("student.txt", {
    encoding: "utf8"
});

readStream.on("data", (chunk) => {
    console.log("Stream Data:", chunk);
});

readStream.on("end", () => {
    console.log("Stream completed successfully");
});